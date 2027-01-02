> [!definicao]
>
> Gravar no banco e avisar a Ana são **duas** coisas, e o servidor pode cair entre elas. Aqui, três peças fecham o buraco: a **bandeja de saída** no banco, o **mensageiro** que leva à fila e o **avisador** que não repete.

> [!analogia] O carimbo da portaria
>
> O porteiro recebe a encomenda e **carimba o número** no livro. O entregador volta com o mesmo pacote, porque perdeu o recibo. O porteiro olha o livro: "esse número já está aqui". Assina de novo, e **não** interfona outra vez.

```animacao
carimbo-da-portaria-cs
```

## Ninguém precisa lembrar

O domínio anota fatos. Ao salvar, o contexto os recolhe:

```csharp Infra/RedeDb.cs (parte)
// todo fato que o domínio anotou vira uma linha na bandeja, na mesma transação
public override Task<int> SaveChangesAsync(CancellationToken c = default)
{
    foreach (var e in ChangeTracker.Entries<Pedido>().ToList())
        Saida.AddRange(e.Entity.RetirarFatos().Select(Mensagem.De));
    return base.SaveChangesAsync(c);
}
```

Não há um `PublicarAsync` no meio da reserva que alguém possa esquecer. Salvou o pedido, o recado **foi junto**.

## O mensageiro

```csharp Infra/Mensageiro.cs (parte)
protected override async Task ExecuteAsync(CancellationToken parar)
{
    while (!parar.IsCancellationRequested)
    {
        try { if (await PassarAsync(100, parar) > 0) continue; }      // havia trabalho? passe de novo já
        catch (Exception e) when (e is not OperationCanceledException) { Falhou(log, e.Message); }
        await Task.Delay(TimeSpan.FromMilliseconds(500), parar);
    }
}

public async Task<int> PassarAsync(int quantas, CancellationToken c)
{
    await using var escopo = escopos.CreateAsyncScope();
    var db = escopo.ServiceProvider.GetRequiredService<RedeDb>();
    await using var t = await db.Database.BeginTransactionAsync(c);
    var lote = await db.Saida.FromSql($"""
        SELECT * FROM "Saida" WHERE "EnviadaEm" IS NULL
        ORDER BY "Id" LIMIT {quantas} FOR UPDATE SKIP LOCKED
        """).ToListAsync(c);

    foreach (var m in lote) await fila.PublicarAsync(m, c);           // só volta quando a fila confirma

    var ids = lote.ConvertAll(m => m.Id);
    await db.Saida.Where(m => ids.Contains(m.Id)).ExecuteUpdateAsync(s => s.SetProperty(m => m.EnviadaEm, DateTimeOffset.UtcNow), c);
    await t.CommitAsync(c);
    return lote.Count;
}
```

Leia a ordem: pega o lote, publica, **espera a fila confirmar**, e só então marca como enviado. Se cair no meio, os recados voltam para a bandeja.

O `SKIP LOCKED` deixa três cópias da API terem três mensageiros, sem combinar nada.

## A fila que confirma

```csharp Infra/FilaNoRabbit.cs (parte)
public async Task PublicarAsync(Mensagem m, CancellationToken c)
{
    var canal = await CanalAsync(c);
    var p = new BasicProperties { MessageId = m.Id.ToString(), Type = m.Tipo, Persistent = true, ContentType = "application/json" };
    await canal.BasicPublishAsync(Troca, m.Tipo, mandatory: false, p, Encoding.UTF8.GetBytes(m.Corpo), c);
}
```

`Persistent = true` guarda a mensagem em disco. E o canal é aberto com as confirmações ligadas: o `BasicPublishAsync` só volta quando o RabbitMQ diz "**está comigo**". Sem isso, ele volta assim que os bytes saem pela porta.

O `MessageId` é o número da encomenda. Guarde esse nome.

## O avisador

É outro programa, com outra vida. Se ele parar uma hora, a loja continua reservando, e os avisos esperam na fila.

```csharp Avisador/Carteiro.cs (parte)
var ouvinte = new AsyncEventingBasicConsumer(canal);
ouvinte.ReceivedAsync += async (_, e) =>
{
    await AvisarAsync(banco, Guid.Parse(e.BasicProperties.MessageId!), e.BasicProperties.Type!, Encoding.UTF8.GetString(e.Body.Span), parar);
    await canal.BasicAckAsync(e.DeliveryTag, multiple: false, parar);      // só depois de gravar
};
```

```csharp Avisador/Carteiro.cs (o livro da portaria)
// a chave primária recusa o recado repetido
public static async Task<bool> AvisarAsync(NpgsqlDataSource banco, Guid id, string tipo, string corpo, CancellationToken c)
{
    using var fato = JsonDocument.Parse(corpo);
    await using var comando = banco.CreateCommand("""
        INSERT INTO "Avisos" ("Mensagem", "Para", "Texto") VALUES ($1, $2, $3) ON CONFLICT DO NOTHING
        """);
    comando.Parameters.AddWithValue(id);
    comando.Parameters.AddWithValue(fato.RootElement.GetProperty("Cliente").GetString()!);
    comando.Parameters.AddWithValue(tipo is "PedidoPronto" ? "sua roupa está pronta" : "horário reservado");
    return await comando.ExecuteNonQueryAsync(c) == 1;
}
```

A chave primária é o `MessageId`. O repetido bate nela, e o `INSERT` não grava nada. O `Ack`, que diz à fila "pode esquecer", vem **depois** de gravar.

## A rede caindo no meio

O teste mais importante desta página. A fila **recebe** o terceiro recado, e a resposta se perde:

```csharp Testes/Casa.cs (parte)
public sealed class FilaDeTeste : IFila
{
    public List<Mensagem> Recebidas { get; } = [];
    public int CairNa { get; set; }

    public Task PublicarAsync(Mensagem m, CancellationToken c)
    {
        Recebidas.Add(m);                                        // a fila recebeu…
        if (--CairNa == 0) throw new IOException("a rede caiu"); // …e a resposta se perdeu
        return Task.CompletedTask;
    }
}
```

```csharp Testes/RedeTestes.cs (parte)
public async Task A_rede_cai_no_meio_e_ninguem_recebe_dois_avisos()
{
    for (var i = 0; i < 5; i++) await Reservar(casa.Como($"m{i}@x.com"), 15, "aviso-01", unidade: 3);
    var mensageiro = new Mensageiro(casa.Services.GetRequiredService<IServiceScopeFactory>(), casa.Fila, NullLogger<Mensageiro>.Instance);

    casa.Fila.CairNa = 3;
    await Assert.ThrowsAsync<IOException>(() => mensageiro.PassarAsync(5, C));
    while (await mensageiro.PassarAsync(50, C) > 0) { }

    var entregues = casa.Fila.Recebidas;
    Assert.Equal(3, entregues.Count - entregues.DistinctBy(m => m.Id).Count());      // três foram repetidas
    await using var banco = NpgsqlDataSource.Create(casa.Banco);
    var novos = 0;
    foreach (var m in entregues) if (await Carteiro.AvisarAsync(banco, m.Id, m.Tipo, m.Corpo, C)) novos++;
    Assert.Equal(entregues.DistinctBy(m => m.Id).Count(), novos);
}
```

Três recados saíram **duas** vezes, como prometido. E o avisador gravou cada um **uma** vez.

## As garantias

| Pergunta | Resposta |
| --- | --- |
| Pode perder aviso? | Não. Ele está no banco até a fila confirmar |
| Pode repetir na fila? | Sim, e está previsto |
| Pode repetir para a Ana? | O registro, não. Veja o aviso abaixo |
| Chega na ordem? | Quase sempre. Com vários mensageiros, não conte com isso |
| E a demora? | Até meio segundo, quando a bandeja estava vazia |

## Limpeza

O `Zelador`, um serviço de fundo, apaga de hora em hora os recados entregues há mais de sete dias, e abre a agenda dos próximos quinze. Sem ele, a bandeja cresceria para sempre.

> [!nao] O alarme certo
>
> Não vigie "quantas mensagens há". Vigie **a idade da mais velha** ainda não enviada. Passou de um minuto, algo parou.

> [!atencao] E a mensagem de verdade?
>
> Aqui, "avisar" grava uma linha no banco. Ao ligar um serviço de mensagens, entra mais um lugar que pode cair no meio: enviou, e a resposta se perdeu. Mande o `MessageId` como chave de idempotência, se o serviço aceitar. Se não aceitar, escolha: arriscar repetir, ou arriscar não avisar. Para "roupa pronta", repetir é melhor.
