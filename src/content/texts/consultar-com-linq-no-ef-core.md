> [!definicao]
>
> No EF Core, `banco.Pedidos.Where(…)` **não busca nada**. Ele monta uma **pergunta**, do tipo `IQueryable`. Você pode ir acrescentando filtros, ordem e colunas. A pergunta só viaja quando alguém pede a **resposta**.

> [!analogia] O pedido no balcão do restaurante
>
> O garçom anota: "um prato do dia… sem cebola… com arroz integral… para viagem". Enquanto você fala, **ninguém cozinha**. Quando você diz "é isso", ele leva **um** papel à cozinha. Ir à cozinha a cada frase seria absurdo. Pior ainda seria trazer a cozinha inteira para a mesa e você separar o que quer.

```animacao
pedido-no-balcao-cs
```

## Montar aos poucos

```csharp consultas.cs
#:package Npgsql.EntityFrameworkCore.PostgreSQL@10.*
#:property PublishAot=false
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Diagnostics;

using var banco = new LavanderiaDb();
banco.Database.EnsureCreated();
banco.Pedidos.AddRange(
    new() { Cliente = "Ana", Situacao = "pronto", Total = 38m },
    new() { Cliente = "Ana", Situacao = "lavando", Total = 20m },
    new() { Cliente = "Davi", Situacao = "pronto", Total = 12m },
    new() { Cliente = "Célia", Situacao = "pronto", Total = 90m });
banco.SaveChanges();
Console.Clear();

string? situacao = "pronto";   // veio da tela
decimal? minimo = null;        // não veio

IQueryable<Pedido> consulta = banco.Pedidos;
if (situacao is not null) consulta = consulta.Where(p => p.Situacao == situacao);
if (minimo is not null) consulta = consulta.Where(p => p.Total >= minimo);

Console.WriteLine("### a pergunta ainda não saiu");

var lista = await consulta
    .OrderByDescending(p => p.Total)
    .Select(p => new { p.Cliente, p.Total })
    .Take(2)
    .ToListAsync();

foreach (var p in lista) Console.WriteLine($">>> {p.Cliente}: {p.Total}");

Console.WriteLine("### um resumo por cliente");
var resumo = await banco.Pedidos
    .GroupBy(p => p.Cliente)
    .Select(g => new { Cliente = g.Key, Pedidos = g.Count(), Total = g.Sum(p => p.Total) })
    .OrderBy(r => r.Cliente)
    .ToListAsync();

foreach (var r in resumo) Console.WriteLine($">>> {r}");

class Pedido
{
    public int Id { get; set; }
    public required string Cliente { get; set; }
    public required string Situacao { get; set; }
    public decimal Total { get; set; }
}

class LavanderiaDb : DbContext
{
    public DbSet<Pedido> Pedidos => Set<Pedido>();
    protected override void OnConfiguring(DbContextOptionsBuilder o) => o
        .UseNpgsql("Host=localhost;Database=lavanderia;Username=rute;Password=segredo")
        .LogTo(Console.WriteLine, [RelationalEventId.CommandExecuted]);
}
```

O resultado:

```text saída
### a pergunta ainda não saiu
-- @situacao='?', @p='?'
SELECT p."Cliente", p."Total"
FROM "Pedidos" AS p
WHERE p."Situacao" = @situacao
ORDER BY p."Total" DESC
LIMIT @p
>>> Célia: 90
>>> Ana: 38
### um resumo por cliente
SELECT p."Cliente", count(*)::int AS "Pedidos", COALESCE(sum(p."Total"), 0.0) AS "Total"
FROM "Pedidos" AS p
GROUP BY p."Cliente"
ORDER BY p."Cliente"
>>> { Cliente = Ana, Pedidos = 2, Total = 58 }
>>> { Cliente = Célia, Pedidos = 1, Total = 90 }
>>> { Cliente = Davi, Pedidos = 1, Total = 12 }
```

O filtro de mínimo não apareceu no SQL, porque ele não foi pedido. Só vieram as duas colunas do `Select`. E a soma por cliente foi feita **pelo banco**: chegaram três linhas prontas, e não todos os pedidos.

## Quem dispara a viagem

| Dispara | Continua montando |
| --- | --- |
| `ToListAsync`, `ToArrayAsync`, `ToDictionaryAsync` | `Where`, `Select` |
| `FirstAsync`, `SingleAsync` e os `OrDefault` | `OrderBy`, `Skip`, `Take` |
| `CountAsync`, `AnyAsync`, `SumAsync` | `GroupBy`, `Join`, `LeftJoin` |
| `foreach`, `await foreach` | `Include`, `Distinct` |

## A posição do ToList muda tudo

```csharp trecho
// traz um milhão de pedidos para a memória, e só então filtra
var ruim = (await banco.Pedidos.ToListAsync()).Where(p => p.Total > 30);

// o banco filtra e manda só os que servem
var bom = await banco.Pedidos.Where(p => p.Total > 30).ToListAsync();
```

As duas compilam e dão o mesmo resultado. Com dez linhas na tabela, ninguém nota a diferença.

## O que o banco não entende

O EF precisa traduzir cada pedaço para SQL. Uma função sua não tem tradução:

```csharp trecho
banco.Pedidos.Where(p => EhClienteAntigo(p.Cliente))   // estoura: could not be translated
```

Três saídas: reescrever com operações simples, trazer pouca coisa e filtrar o resto na memória depois do `ToListAsync`, ou [escrever o SQL](/conceitos/sql-a-mao-no-ef-core).

## Perguntas comuns

| Quero | Escreva |
| --- | --- |
| Saber se existe | `AnyAsync(p => …)`, e não `CountAsync(…) > 0` |
| Texto que contém | `p.Cliente.Contains("an")` |
| Sem ligar para maiúsculas | `EF.Functions.ILike(p.Cliente, "%an%")`, no PostgreSQL |
| Um de uma lista | `ids.Contains(p.Id)` |
| Ver o SQL | `consulta.ToQueryString()` |
| Dar nome à consulta no log | `.TagWith("tela de prontos")` |

> [!nao] Usar a consulta duas vezes
>
> Percorrer o mesmo `IQueryable` em dois `foreach` faz **duas** viagens, e a segunda pode trazer outra resposta. Guarde com `ToListAsync` se vai usar mais de uma vez.

> [!atencao] Sempre com ordem
>
> `Take(10)` sem `OrderBy` devolve dez quaisquer. Pode parecer certo por meses, até o banco mudar o jeito de ler. Com `Skip` e `Take`, ordene por algo que não se repita, como o `Id`.
