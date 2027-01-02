> [!definicao]
>
> Você salva o pedido e **depois** publica a mensagem. Se o programa cair no meio, o pedido existe e **ninguém foi avisado**. A **outbox** resolve: a mensagem é gravada em uma tabela, **na mesma transação** do pedido. Outro processo lê essa tabela e publica.

> [!analogia] A bandeja de saída
>
> No escritório, a secretária não larga tudo para ir ao correio a cada carta. Assina o contrato e, no mesmo gesto, põe a carta na **bandeja de saída**, em cima da mesa. Se ela passar mal dali a um minuto, a carta **está lá**. O mensageiro passa de tempos em tempos, leva o que houver e risca da lista.

```animacao
bandeja-de-saida-cs
```

## O buraco

```csharp trecho: ruim
await banco.SaveChangesAsync();          // gravou
                                         // ← o servidor reiniciou aqui
await fila.PublicarAsync(new PedidoFechado(7));   // nunca aconteceu
```

Inverter a ordem só troca o problema: avisa-se de um pedido que não foi gravado.

## Com a bandeja

```csharp outbox.cs
#:package Npgsql.EntityFrameworkCore.PostgreSQL@10.*
#:property PublishAot=false
using System.Text.Json;
using Microsoft.EntityFrameworkCore;

await using (var banco = new LavanderiaDb())
{
    await banco.Database.EnsureCreatedAsync();
    for (var id = 1; id <= 6; id++)
    {
        banco.Add(new Pedido { Id = id, Cliente = $"cliente {id}" });
        banco.Add(Mensagem.De(new PedidoFechado(id)));
    }
    await banco.SaveChangesAsync();          // pedidos e recados: ou tudo, ou nada
}

// dois mensageiros ao mesmo tempo
var levadas = await Task.WhenAll(Mensageiro.PassarAsync(3), Mensageiro.PassarAsync(3));
Console.WriteLine($"o primeiro levou {levadas[0].Count}, o segundo levou {levadas[1].Count}");
Console.WriteLine($"repetidas: {levadas[0].Intersect(levadas[1]).Count()}");

await using (var banco = new LavanderiaDb())
    Console.WriteLine($"ainda na bandeja: {await banco.Saida.CountAsync(m => m.EnviadaEm == null)}");

record PedidoFechado(int Id);

class Pedido { public int Id { get; set; } public required string Cliente { get; set; } }

class Mensagem
{
    public Guid Id { get; init; } = Guid.CreateVersion7();   // em ordem de chegada
    public required string Tipo { get; init; }
    public required string Corpo { get; init; }
    public DateTime CriadaEm { get; init; } = DateTime.UtcNow;
    public DateTime? EnviadaEm { get; set; }
    public static Mensagem De<T>(T fato) => new() { Tipo = typeof(T).Name, Corpo = JsonSerializer.Serialize(fato) };
}

static class Mensageiro
{
    public static async Task<List<string>> PassarAsync(int quantas)
    {
        await using var banco = new LavanderiaDb();
        await using var t = await banco.Database.BeginTransactionAsync();
        var lote = await banco.Saida.FromSql($"""
            SELECT * FROM "Saida" WHERE "EnviadaEm" IS NULL
            ORDER BY "Id" LIMIT {quantas} FOR UPDATE SKIP LOCKED
            """).ToListAsync();

        foreach (var m in lote)
        {
            await Task.Delay(50);            // aqui entra o BasicPublishAsync, com o m.Id como MessageId
            m.EnviadaEm = DateTime.UtcNow;
        }
        await banco.SaveChangesAsync();
        await t.CommitAsync();
        return lote.ConvertAll(m => m.Corpo);
    }
}

class LavanderiaDb : DbContext
{
    public DbSet<Pedido> Pedidos => Set<Pedido>();
    public DbSet<Mensagem> Saida => Set<Mensagem>();
    protected override void OnModelCreating(ModelBuilder m) =>
        m.Entity<Mensagem>().HasIndex(x => x.Id).HasFilter("\"EnviadaEm\" IS NULL");   // índice só das pendentes
    protected override void OnConfiguring(DbContextOptionsBuilder o) =>
        o.UseNpgsql("Host=localhost;Database=lavanderia;Username=rute;Password=segredo");
}
```

```bash
dotnet run outbox.cs
```

```text saída
o primeiro levou 3, o segundo levou 3
repetidas: 0
ainda na bandeja: 0
```

O `FOR UPDATE SKIP LOCKED` quer dizer: "pegue as primeiras **que ninguém está segurando**". Por isso os dois mensageiros trabalharam juntos sem repetir nenhuma.

## O que ela garante

**Pelo menos uma vez.** Se o mensageiro publicar e cair antes de marcar, a mensagem sai de novo. Por isso o `Id` viaja junto: quem recebe percebe a [repetição](/conceitos/consumidor-idempotente-em-csharp).

"Exatamente uma vez" de ponta a ponta não existe de graça. Existe entregar ao menos uma vez e **ignorar** repetidas.

## Em produção

| Cuidado | Como |
| --- | --- |
| Quem roda o mensageiro | Um [`BackgroundService`](/conceitos/backgroundservice-e-tarefas-hospedadas-no-dotnet), a cada segundo |
| Esperar menos | O `LISTEN/NOTIFY` do PostgreSQL acorda o mensageiro |
| A tabela cresce | Apague as enviadas há mais de alguns dias |
| Uma mensagem que nunca vai | Conte as tentativas e separe depois de dez |
| Alarme | Idade da pendente mais antiga. Passou de um minuto, avise |

O último é o melhor sinal de que algo parou.

## Pronto ou feito à mão?

Wolverine, CAP e MassTransit trazem a outbox pronta, com a limpeza e as tentativas. Entenda a versão de vinte linhas antes: quando a fila encalhar, é ela que você vai investigar.

> [!nao] Transação longa
>
> O lote fica travado enquanto publica. Mantenha-o pequeno, e ponha tempo limite na publicação.

> [!atencao] Anotar sem esquecer
>
> Nenhum programador deveria precisar lembrar do `banco.Add(Mensagem.De(…))`. Um [interceptador](/conceitos/interceptadores-e-auditoria-automatica-no-ef-core) recolhe os eventos das entidades e grava as mensagens ao salvar.
