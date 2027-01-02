> [!definicao]
>
> O EF Core faz três trabalhos em uma consulta: **traduz** o LINQ para SQL, **espera** o banco, e **monta** os objetos. Dá para gastar menos nos três: trazer menos colunas, não vigiar o que só vai ser lido, e guardar a tradução pronta.

> [!analogia] O pedido no balcão
>
> O freguês novo lê o cardápio, pensa, pergunta. O de todo dia diz "**o de sempre**", e a cozinha já começou. E quem só quer o café não pede a **bandeja completa** para deixar o pão no prato.

```animacao
o-de-sempre-cs
```

## Medir quatro jeitos

Cinco mil pedidos, cada um com uma observação comprida que a lista **não usa**.

```csharp consultas.cs
#:package Npgsql.EntityFrameworkCore.PostgreSQL@10.*
#:property PublishAot=false
using System.Diagnostics;
using Microsoft.EntityFrameworkCore;

await using (var db = new Loja())
{
    await db.Database.EnsureCreatedAsync();
    db.Pedidos.AddRange(Enumerable.Range(1, 5000).Select(i => new Pedido { Cliente = $"cliente {i}", Valor = i, Observacao = new string('x', 2000) }));
    await db.SaveChangesAsync();
}

await Medir("tudo, com vigia  ", async db => (await db.Pedidos.OrderBy(p => p.Id).Take(500).ToListAsync()).Count);
await Medir("AsNoTracking     ", async db => (await db.Pedidos.AsNoTracking().OrderBy(p => p.Id).Take(500).ToListAsync()).Count);
await Medir("Select           ", async db => (await db.Pedidos.OrderBy(p => p.Id).Take(500).Select(p => new { p.Id, p.Cliente, p.Valor }).ToListAsync()).Count);
await Medir("um, pelo LINQ    ", async db => (await db.Pedidos.AsNoTracking().FirstAsync(p => p.Id == 42)).Id);
await Medir("um, compilada    ", async db => (await Prontas.PorId(db, 42))!.Id);

static async Task Medir(string nome, Func<Loja, Task<int>> consulta)
{
    for (var i = 0; i < 50; i++) { await using var db = new Loja(); await consulta(db); }      // aquecer
    var memoria = GC.GetTotalAllocatedBytes(true); var relogio = Stopwatch.StartNew();
    for (var i = 0; i < 200; i++) { await using var db = new Loja(); await consulta(db); }
    Console.WriteLine($"{nome} {relogio.Elapsed.TotalMilliseconds / 200,6:0.00} ms  {(GC.GetTotalAllocatedBytes(true) - memoria) / 200 / 1024,5} KB");
}

static class Prontas
{
    public static readonly Func<Loja, int, Task<Pedido?>> PorId =
        EF.CompileAsyncQuery((Loja db, int id) => db.Pedidos.AsNoTracking().FirstOrDefault(p => p.Id == id));
}

class Loja : DbContext
{
    public DbSet<Pedido> Pedidos => Set<Pedido>();
    protected override void OnConfiguring(DbContextOptionsBuilder o) => o.UseNpgsql("Host=localhost;Database=lavanderia;Username=rute;Password=segredo");
}
class Pedido { public int Id { get; set; } public required string Cliente { get; set; } public decimal Valor { get; set; } public required string Observacao { get; set; } }
```

O resultado:

```text saída (média de 200 vezes)
tudo, com vigia     4,75 ms   2502 KB
AsNoTracking        2,50 ms   2206 KB
Select              1,07 ms    233 KB
um, pelo LINQ       0,67 ms     61 KB
um, compilada       0,57 ms     56 KB
```

Os três primeiros trazem as mesmas 500 linhas. O `Select` ganha com folga: a observação **não saiu do banco**. A consulta compilada, comparada com a de cima, ganha no tempo de preparar, que só aparece porque a busca é muito rápida.

## A ordem de tentar

| Mudança | Ganho típico | Custo para o código |
| --- | --- | --- |
| Um índice que falta | Enorme | Nenhum |
| `Select` só com o necessário | Grande | Pequeno |
| Página de 50, e não tudo | Grande | Pequeno |
| `AsNoTracking` | Médio | Nenhum |
| `AddDbContextPool` | Pequeno | Nenhum |
| Consulta compilada | Pequeno | Médio |
| SQL na mão, com Dapper | Depende | Maior |

Comece **de cima**. A consulta compilada no meio de um código sem índice é enfeite.

## Projetar também evita o Include

```csharp trecho
var lista = await db.Pedidos
    .OrderByDescending(p => p.AbertoEm).Take(50)
    .Select(p => new PedidoNaLista(p.Id, p.Cliente.Nome, p.Pecas.Sum(x => x.Preco)))
    .ToListAsync();
```

Nada de `Include`. O EF monta o `JOIN` e a soma sozinho, e traz três colunas.

## Quando compilar

O EF já guarda a tradução de cada consulta, e a reencontra pela forma dela. Procurar nesse guardado custa pouco. A compilada **pula** essa procura. Só se percebe em consultas minúsculas, que rodam milhares de vezes por segundo.

Ela tem limites: a forma é fixa. Não serve para aquele filtro que às vezes tem três condições e às vezes uma.

## Uma ida só para várias mudanças

```csharp trecho
await db.Pedidos.Where(p => p.Estado == Estado.Entregue && p.Dia < limite)
    .ExecuteUpdateAsync(s => s.SetProperty(p => p.Arquivado, true));
```

Muda dez mil linhas **sem trazer nenhuma** para a memória.

> [!nao] O plano do banco
>
> O EF faz a parte dele, e o Postgres faz a outra. Se a consulta ainda está lenta, copie o SQL do log, rode com `EXPLAIN ANALYZE`, e leia. A resposta costuma estar ali.

> [!atencao] Dois contextos ao mesmo tempo
>
> Um `DbContext` não aceita duas consultas juntas. Para rodar em paralelo, crie dois, com a fábrica. E confira se vale: muitas vezes, **uma** consulta bem escrita substitui as duas.
