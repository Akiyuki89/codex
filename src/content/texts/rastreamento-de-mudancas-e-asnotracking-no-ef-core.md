> [!definicao]
>
> Quando o EF traz um objeto, ele guarda uma **cópia dos valores originais**. Isso é o **rastreamento** (*change tracking*). No `SaveChanges`, compara o objeto com a cópia e descobre o que gravar. Para dados que serão só **mostrados**, essa cópia é trabalho à toa.

> [!analogia] A foto do apartamento alugado
>
> Na entrega das chaves, o corretor **fotografa** tudo. Na devolução, compara: parede furada, lâmpada trocada. Sem a foto, não saberia o que mudou. Mas fotografar cada cômodo quando a pessoa veio **só visitar** é perda de tempo.

```animacao
foto-do-apartamento-cs
```

## Ver o que ele sabe

```csharp rastrear.cs
#:package Npgsql.EntityFrameworkCore.PostgreSQL@10.*
#:property PublishAot=false
using Microsoft.EntityFrameworkCore;

using (var b = new LavanderiaDb())
{
    b.Database.EnsureCreated();
    b.Pedidos.AddRange(new() { Cliente = "Ana", Total = 38m }, new() { Cliente = "Davi", Total = 12m });
    b.SaveChanges();
}

using (var b = new LavanderiaDb())
{
    var pedidos = b.Pedidos.OrderBy(p => p.Id).ToList();
    pedidos[0].Total = 42m;
    b.Pedidos.Remove(pedidos[1]);
    b.Pedidos.Add(new Pedido { Cliente = "Célia", Total = 90m });

    foreach (var e in b.ChangeTracker.Entries<Pedido>())
    {
        var mudou = e.Properties.Where(p => p.IsModified)
            .Select(p => $"{p.Metadata.Name}: {p.OriginalValue} -> {p.CurrentValue}");
        Console.WriteLine($"{e.Entity.Cliente,-6} {e.State,-9} {string.Join(", ", mudou)}");
    }

    Console.WriteLine($"mesmo objeto? {ReferenceEquals(pedidos[0], b.Pedidos.First(p => p.Cliente == "Ana"))}");
}

using (var b = new LavanderiaDb())
{
    var p = b.Pedidos.AsNoTracking().First(p => p.Cliente == "Ana");
    p.Total = 1000m;
    Console.WriteLine($"sem rastrear: gravou {b.SaveChanges()}, vigiando {b.ChangeTracker.Entries().Count()}");
}

class Pedido { public int Id { get; set; } public required string Cliente { get; set; } public decimal Total { get; set; } }

class LavanderiaDb : DbContext
{
    public DbSet<Pedido> Pedidos => Set<Pedido>();
    protected override void OnConfiguring(DbContextOptionsBuilder o) =>
        o.UseNpgsql("Host=localhost;Database=lavanderia;Username=rute;Password=segredo");
}
```

O resultado:

```text saída
Célia  Added     
Ana    Modified  Total: 38 -> 42
Davi   Deleted   
mesmo objeto? True
sem rastrear: gravou 0, vigiando 0
```

A segunda busca pela Ana devolveu **o mesmo objeto**, já com 42 reais. Para um contexto, cada linha do banco tem um só representante.

Com `AsNoTracking`, a mudança para mil reais foi ignorada: ninguém estava olhando.

## Os estados

| Estado | Quer dizer | No SaveChanges |
| --- | --- | --- |
| `Added` | Novo | `INSERT` |
| `Modified` | Alguma coluna mudou | `UPDATE` só dela |
| `Deleted` | Marcado para sair | `DELETE` |
| `Unchanged` | Igual à foto | Nada |
| `Detached` | O contexto nem conhece | Nada |

## Quanto custa

Vinte mil pedidos, lidos dos dois jeitos no nosso laboratório:

```text saída
com rastreamento    82 ms    17 MB
AsNoTracking        13 ms     7 MB
```

Com uma linha só, a diferença não se percebe. Em listas grandes e telas muito acessadas, ela aparece.

## Quando usar cada um

- **Vai mudar e gravar**: com rastreamento, que é o padrão.
- **Vai só mostrar**: `AsNoTracking()`.
- **Projetou para um DTO com `Select`**: não há entidade, então não há rastreamento, e `AsNoTracking` não muda nada.

Em um serviço só de leitura, dá para desligar para todas as consultas com `UseQueryTrackingBehavior(QueryTrackingBehavior.NoTracking)`.

> [!nao] "Already being tracked"
>
> O erro *The instance of entity type cannot be tracked because another instance with the same key value is already being tracked* aparece quando você busca o pedido 7 e depois chama `Update` com **outro** objeto de número 7. Altere o que já está na mesa, em vez de trazer um gêmeo.

> [!atencao] Mudança que não veio de você
>
> O rastreamento só conhece o que aconteceu **neste** contexto. Se outra pessoa mudou a linha no banco, o seu objeto continua com o valor velho. Para isso existe a [concorrência otimista](/conceitos/concorrencia-otimista-no-ef-core).
