> [!definicao]
>
> Todas as cópias da API conversam com **um** banco. Ele é o único que vê tudo ao mesmo tempo, e por isso é ele quem decide quem ficou com a última máquina.

> [!analogia] A chave no gancho
>
> Há **dois ganchos** com chaves. Quem quer usar a máquina precisa **tirar a chave**. Ninguém pergunta "ainda tem?" para voltar dali a um minuto: a mão que pega é a mesma que descobre. Gancho vazio, não há discussão.

```animacao
chave-no-gancho-cs
```

## O buraco

```csharp trecho: ruim
var vaga = await db.Vagas.FirstAsync(…);
if (vaga.Ocupadas < vaga.Capacidade)      // duzentas pessoas leram "há vaga"
{
    vaga.Ocupadas++;                       // e as duzentas chegaram aqui
    await db.SaveChangesAsync();
}
```

Entre ler e gravar passam alguns milissegundos. Às dez de sábado, cabe muita gente neles.

## Sem buraco

```csharp Infra/PedidosNoBanco.cs (parte)
public async Task<Gravacao> GuardarReservaAsync(Pedido pedido, CancellationToken c)
{
    await using var t = await db.Database.BeginTransactionAsync(c);
    db.Add(pedido);
    try { await db.SaveChangesAsync(c); }
    catch (DbUpdateException e) when (e.InnerException is PostgresException { SqlState: PostgresErrorCodes.UniqueViolation })
    {
        db.ChangeTracker.Clear();
        return Gravacao.Repetido;
    }

    // por último, a linha disputada: quanto menos tempo ela ficar presa, melhor
    var coube = await db.Vagas
        .Where(v => v.Unidade == pedido.Unidade && v.Janela == pedido.Janela && v.Ocupadas < v.Capacidade)
        .ExecuteUpdateAsync(v => v.SetProperty(x => x.Ocupadas, x => x.Ocupadas + 1), c);
    if (coube == 0) return Gravacao.Lotado;      // sem Commit, tudo é desfeito

    await t.CommitAsync(c);
    return Gravacao.Guardado;
}
```

O `ExecuteUpdate` vira um comando só: "**some um, se couber**". O PostgreSQL faz um de cada vez, e responde quantas linhas mudou. Zero quer dizer que não coube.

Três detalhes:

1. O pedido, o recado e a vaga estão na **mesma transação**. Não coube? Os três somem juntos.
2. A linha da vaga, que todos disputam, é tocada **por último**. Parece capricho, e quase triplicou o número de reservas por segundo. Está [medido](/conceitos/lavanderia-em-rede-desempenho-medido).
3. A chave repetida é descoberta pelo **índice único**. Se o primeiro toque ainda não terminou, o segundo espera por ele.

## As regras que o banco cobra

```csharp Infra/RedeDb.cs (parte)
protected override void OnModelCreating(ModelBuilder m)
{
    m.Entity<Pedido>(p =>
    {
        p.Property(x => x.Estado).HasConversion<string>().HasMaxLength(12);
        p.OwnsMany(x => x.Pecas, d => d.ToJson());
        p.HasIndex(x => new { x.Cliente, x.Chave }).IsUnique();
        p.HasIndex(x => new { x.Unidade, x.Janela }).HasFilter("\"Estado\" IN ('Reservado', 'Lavando', 'Pronto')");
        p.Property<uint>("xmin").IsRowVersion();
        p.HasQueryFilter(x => quem.Papel == Papel.Rede
            || (quem.Papel == Papel.Atendente && x.Unidade == quem.Unidade)
            || x.Cliente == quem.Id);
    });
    // …
    v.ToTable(t => t.HasCheckConstraint("cabe", "\"Ocupadas\" BETWEEN 0 AND \"Capacidade\""));
}
```

| Linha | Impede |
| --- | --- |
| `IsUnique` em cliente e chave | Dois pedidos do mesmo toque |
| `HasCheckConstraint` | Lotação impossível, mesmo com um erro no programa |
| `IsRowVersion` | Dois atendentes avançando o mesmo pedido |
| `HasQueryFilter` | Ver o que não é seu |

O índice de `Unidade` e `Janela` é **parcial**: só guarda os pedidos em andamento. Os já entregues, que são quase todos, ficam fora.

## O filtro por dono

Com o `HasQueryFilter`, um `db.Pedidos.ToListAsync()` esquecido devolve **só** o que a pessoa pode ver. A segurança não depende de alguém lembrar do `Where` às seis da tarde de sexta.

O `quem` vem do crachá da requisição. Para a Ana, o pedido do Davi não é "proibido": ele **não existe**, e a resposta é 404.

## Abrir a agenda

Os horários precisam existir para serem ocupados. Todo dia nascem mais 360 linhas, doze horários em trinta lojas:

```csharp Infra/Agenda.cs (parte)
// abre os horários das 8h às 19h; rodar duas vezes não muda nada
public static async Task AbrirAsync(RedeDb db, DateOnly de, int dias, CancellationToken c)
{
    DateTimeOffset[] horas = [.. Enumerable.Range(0, dias).SelectMany(d => Enumerable.Range(8, 12).Select(h => Inicio(de.AddDays(d), h)))];
    await db.Database.ExecuteSqlAsync($"""
        INSERT INTO "Vagas" ("Unidade", "Janela", "Capacidade", "Ocupadas")
        SELECT u."Id", j, u."Maquinas", 0 FROM "Unidades" u CROSS JOIN unnest({horas}) AS j
        ON CONFLICT DO NOTHING
        """, c);
}
```

O `ON CONFLICT DO NOTHING` deixa rodar de novo sem medo. Duas cópias da API abrindo a agenda juntas não causam nada.

## O dinheiro no banco

O tipo `Dinheiro` vira `numeric(12,2)`, que é exato. As três colunas, total, rede e loja, são **gravadas**, e não recalculadas no relatório. Se a taxa mudar em março, os pedidos de fevereiro continuam certos.

> [!nao] E com `lock`?
>
> O `lock` do C# protege dentro de **um** programa. Com duas cópias da API, cada uma tem o seu cadeado, e as duas vendem a última vaga. O banco é o cadeado que todos enxergam.

> [!atencao] Fuso
>
> "Dez horas" é dez horas **na loja**. O banco guarda em UTC, e a classe `Agenda` converte na entrada e na saída. Guardar a hora local sem dizer de onde é funciona até a primeira loja em Manaus.
