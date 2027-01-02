> [!definicao]
>
> **EF Core** em uma página. Cada consulta aparece com o SQL que gerou de verdade, neste caso no SQLite.

> [!analogia] O dicionário de bolso
>
> De um lado, a frase em C#. Do outro, a mesma frase na língua do banco. Quem confere a tradução não passa vergonha.

## O contexto

```csharp banco.cs
#:property PublishAot=false
#:package Microsoft.EntityFrameworkCore.Sqlite@10.*
using Microsoft.EntityFrameworkCore;

using var db = new Banco();
db.Database.EnsureCreated();

class Cliente { public int Id { get; set; } public string Nome { get; set; } = ""; public List<Pedido> Pedidos { get; } = []; }
class Pedido
{
    public int Id { get; set; }
    public decimal Total { get; set; }
    public bool Pronto { get; set; }
    public int ClienteId { get; set; }
    public Cliente Cliente { get; set; } = null!;
}

class Banco : DbContext
{
    public DbSet<Cliente> Clientes => Set<Cliente>();
    public DbSet<Pedido> Pedidos => Set<Pedido>();
    protected override void OnConfiguring(DbContextOptionsBuilder o) => o.UseSqlite("Data Source=loja.db");
    protected override void OnModelCreating(ModelBuilder m)
    {
        m.Entity<Cliente>().HasIndex(c => c.Nome).IsUnique();
        m.Entity<Pedido>().HasOne(p => p.Cliente).WithMany(c => c.Pedidos).OnDelete(DeleteBehavior.Restrict);
    }
}
```

## Ler

```text a linha em C#, e o SQL
db.Pedidos.Where(p => p.Pronto)
    SELECT "p"."Id", "p"."ClienteId", "p"."Pronto", "p"."Total"
    FROM "Pedidos" AS "p"
    WHERE "p"."Pronto"

db.Pedidos.Select(p => new { p.Id, p.Cliente.Nome })
    SELECT "p"."Id", "c"."Nome"
    FROM "Pedidos" AS "p"
    INNER JOIN "Clientes" AS "c" ON "p"."ClienteId" = "c"."Id"

db.Clientes.Include(c => c.Pedidos)
    SELECT "c"."Id", "c"."Nome", "p"."Id", "p"."ClienteId", "p"."Pronto", "p"."Total"
    FROM "Clientes" AS "c"
    LEFT JOIN "Pedidos" AS "p" ON "c"."Id" = "p"."ClienteId"
    ORDER BY "c"."Id"

db.Pedidos.OrderBy(p => p.Id).Skip(20).Take(10)
    SELECT "p"."Id", "p"."ClienteId", "p"."Pronto", "p"."Total"
    FROM "Pedidos" AS "p"
    ORDER BY "p"."Id"
    LIMIT @p1 OFFSET @p

db.Clientes.Where(c => EF.Functions.Like(c.Nome, "An%"))
    SELECT "c"."Id", "c"."Nome"
    FROM "Clientes" AS "c"
    WHERE "c"."Nome" LIKE 'An%'

db.Pedidos.GroupBy(p => p.ClienteId).Select(g => new { g.Key, N = g.Count() })
    SELECT "p"."ClienteId" AS "Key", COUNT(*) AS "N"
    FROM "Pedidos" AS "p"
    GROUP BY "p"."ClienteId"

db.Clientes.Where(c => c.Pedidos.Any(p => !p.Pronto))
    SELECT "c"."Id", "c"."Nome"
    FROM "Clientes" AS "c"
    WHERE EXISTS (
        SELECT 1
        FROM "Pedidos" AS "p"
        WHERE "c"."Id" = "p"."ClienteId" AND NOT ("p"."Pronto"))
```

Um só: `FirstOrDefaultAsync(p => p.Id == 7)`, ou `FindAsync(7)`, que olha antes o que já está na memória.

## Gravar

```csharp trecho
db.Add(pedido);                                   // INSERT, no SaveChanges
pedido.Pronto = true;                             // percebe sozinho: UPDATE
db.Remove(pedido);                                // DELETE
await db.SaveChangesAsync();                      // manda tudo, em uma transação

await db.Pedidos.Where(p => p.Pronto).ExecuteDeleteAsync();                       // direto no banco, já
await db.Pedidos.Where(p => p.Id == 7).ExecuteUpdateAsync(s => s.SetProperty(p => p.Pronto, true));
```

Os `Execute…` rodam **na hora**, sem esperar o `SaveChanges`, e sem mudar os objetos que você já leu.

## Transação e concorrência

```csharp trecho
await using var t = await db.Database.BeginTransactionAsync();
… ; await db.SaveChangesAsync(); await t.CommitAsync();

m.Entity<Pedido>().Property(p => p.Versao).IsRowVersion();      // alguém mudou antes?
catch (DbUpdateConcurrencyException) { … 409 … }
```

## Linha de comando

| Comando | Faz |
| --- | --- |
| `dotnet tool install dotnet-ef` | Instala a ferramenta |
| `dotnet ef migrations add Inicial` | Cria a migração |
| `dotnet ef migrations remove` | Desfaz a última, se não foi aplicada |
| `dotnet ef database update` | Aplica |
| `dotnet ef database update Inicial` | Volta até aquela |
| `dotnet ef migrations script --idempotent` | O SQL, para revisar |
| `dotnet ef migrations bundle` | Um programa que aplica, para a entrega |
| `dotnet ef dbcontext scaffold "…" Provedor` | Cria as classes de um banco pronto |

## Trocar o provedor

`UseSqlite`, `UseNpgsql`, `UseSqlServer`, `UseMySql`. O LINQ é quase todo igual. As migrações **não são**: gere um conjunto para cada banco.

> [!atencao] ToList cedo demais
>
> `db.Pedidos.ToList().Where(…)` traz **a tabela inteira** e filtra na memória. O `ToListAsync()` é a última palavra da linha.
