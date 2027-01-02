> [!definicao]
>
> Ao buscar um pedido, o EF traz **só o pedido**. O cliente vem nulo e a lista de peças vem vazia, mesmo havendo peças no banco. Você precisa **dizer o que quer junto**: com `Include`, que traz os objetos, ou com `Select`, que monta só o necessário.

> [!analogia] A encomenda do depósito
>
> Você pede "a caixa 7" ao depósito. Vem a caixa 7, e só. Se queria os **manuais** e os **cabos**, tinha de ter dito. Pedir "a caixa 7 com tudo que tem relação com ela" enche o caminhão. O pedido inteligente é "da caixa 7, me mande **a lista do que tem dentro**": cabe em uma folha.

```animacao
encomenda-do-deposito-cs
```

## Três jeitos, três resultados

```csharp carregar.cs
#:package Npgsql.EntityFrameworkCore.PostgreSQL@10.*
#:property PublishAot=false
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Diagnostics;

using (var b = new LavanderiaDb(false))
{
    b.Database.EnsureCreated();
    b.Add(new Cliente { Nome = "Ana", Telefone = "1111", Pedidos = { new Pedido { Pecas = { new() { Tipo = "camisa" }, new() { Tipo = "calça" } } } } });
    b.SaveChanges();
}

Console.WriteLine("### 1. sem pedir nada");
using (var b = new LavanderiaDb(false))
{
    var p = await b.Pedidos.FirstAsync();
    Console.WriteLine($"cliente: {p.Cliente?.Nome ?? "(nulo)"}, peças: {p.Pecas.Count}");
}

Console.WriteLine("### 2. com Include");
using (var b = new LavanderiaDb(true))
{
    var p = (await b.Pedidos.Include(p => p.Cliente).Include(p => p.Pecas).ToListAsync())[0];
    Console.WriteLine($"cliente: {p.Cliente.Nome}, peças: {p.Pecas.Count}");
}

Console.WriteLine("### 3. com Select");
using (var b = new LavanderiaDb(true))
{
    var p = (await b.Pedidos.Select(p => new { p.Id, Cliente = p.Cliente.Nome, Pecas = p.Pecas.Count }).ToListAsync())[0];
    Console.WriteLine(p);
}

class Cliente { public int Id { get; set; } public required string Nome { get; set; } public string? Telefone { get; set; } public List<Pedido> Pedidos { get; } = []; }
class Pedido { public int Id { get; set; } public int ClienteId { get; set; } public Cliente Cliente { get; set; } = null!; public List<Peca> Pecas { get; } = []; }
class Peca { public int Id { get; set; } public int PedidoId { get; set; } public required string Tipo { get; set; } }

class LavanderiaDb(bool mostrar) : DbContext
{
    public DbSet<Pedido> Pedidos => Set<Pedido>();
    protected override void OnConfiguring(DbContextOptionsBuilder o)
    {
        o.UseNpgsql("Host=localhost;Database=lavanderia;Username=rute;Password=segredo");
        if (mostrar) o.LogTo(Console.WriteLine, [RelationalEventId.CommandExecuted]);
    }
}
```

O resultado:

```text saída
### 1. sem pedir nada
cliente: (nulo), peças: 0
### 2. com Include
SELECT p."Id", p."ClienteId", c."Id", c."Nome", c."Telefone", p0."Id", p0."PedidoId", p0."Tipo"
FROM "Pedidos" AS p
INNER JOIN "Cliente" AS c ON p."ClienteId" = c."Id"
LEFT JOIN "Peca" AS p0 ON p."Id" = p0."PedidoId"
ORDER BY p."Id", c."Id"
cliente: Ana, peças: 2
### 3. com Select
SELECT p."Id", c."Nome" AS "Cliente", (
    SELECT count(*)::int
    FROM "Peca" AS p0
    WHERE p."Id" = p0."PedidoId") AS "Pecas"
FROM "Pedidos" AS p
INNER JOIN "Cliente" AS c ON p."ClienteId" = c."Id"
{ Id = 1, Cliente = Ana, Pecas = 2 }
```

No primeiro, **nenhum erro avisou** que faltava algo: peças zero, com duas no banco. No segundo, vieram todas as colunas de três tabelas. No terceiro, três valores, com a contagem feita pelo banco.

## Qual usar

```ramos
Para que é este dado?
Mostrar em uma tela ou devolver na API -> Select para um DTO
Mudar o pedido e as peças, e gravar -> Include
Só saber se existe ou quantos há -> AnyAsync ou CountAsync
```

O `Select` dispensa o `Include`. Se os dois aparecem na mesma consulta, o `Include` é ignorado.

## Níveis e filtros

```csharp trecho
var pedidos = await banco.Pedidos
    .Include(p => p.Pecas.Where(x => x.Tipo == "camisa"))  // só algumas
        .ThenInclude(x => x.Servicos)                      // o nível de baixo
    .ToListAsync();
```

## Várias listas: cuidado com a multiplicação

Um pedido com 10 peças e 10 fotos, carregado com dois `Include`, devolve **100 linhas**: cada peça combinada com cada foto. O EF junta tudo certo no fim, mas o banco e a rede carregaram as repetições. `AsSplitQuery` troca isso por uma consulta para cada lista:

```csharp trecho
await banco.Pedidos.Include(p => p.Pecas).Include(p => p.Fotos).AsSplitQuery().ToListAsync();
```

O preço é mais de uma viagem, e a chance de alguém gravar algo entre uma e outra.

## Os outros dois jeitos

| Jeito | Como | Cuidado |
| --- | --- | --- |
| Explícito | `await banco.Entry(p).Collection(x => x.Pecas).LoadAsync()` | Uma viagem a mais, quando você decide |
| Preguiçoso (*lazy*) | Pacote `Proxies` e propriedades `virtual` | Uma viagem a cada acesso, sem você ver: o [problema N+1](/conceitos/o-problema-n-1-no-ef-core) |

> [!nao] Às vezes vem sem Include
>
> Se o cliente já estava na mesa, rastreado por outra consulta, o EF liga os dois sozinho. Por isso o código "funciona" em um teste e vem nulo em outro. Não conte com isso: peça o que precisa.

> [!atencao] DTO com Select reaproveitável
>
> Guarde a projeção em uma `Expression<Func<Pedido, PedidoResumo>>` e use em várias consultas: `banco.Pedidos.Select(PedidoResumo.DePedido)`. Uma função comum não serviria, porque o EF não consegue traduzi-la.
