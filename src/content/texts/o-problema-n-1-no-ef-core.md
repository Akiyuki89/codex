> [!definicao]
>
> Você busca 100 pedidos: **uma** consulta. Depois, em um laço, busca o cliente de cada um: mais **100**. Total, 101 viagens para montar uma tela. É o **problema N+1**, o motivo mais comum de lentidão em programas com ORM.

> [!analogia] O mercado item por item
>
> A receita pede dez ingredientes. Você vai ao mercado, compra o ovo, volta. Vai de novo, compra a farinha, volta. **Cada compra é rapidíssima**; o que mata é a viagem. Com a lista na mão, seria uma ida só. O mercado não está lento. Você é que está indo demais.

```animacao
mercado-item-por-item-cs
```

## Ver acontecer

```csharp nmaisum.cs
#:package Npgsql.EntityFrameworkCore.PostgreSQL@10.*
#:property PublishAot=false
using System.Diagnostics;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Diagnostics;

using (var b = new LavanderiaDb())
{
    b.Database.EnsureCreated();
    for (var i = 1; i <= 500; i++)
        b.Add(new Cliente { Nome = $"Cliente {i}", Pedidos = { new Pedido { Total = i } } });
    b.SaveChanges();
}

await Medir("consulta no laço", async b =>
{
    var linhas = new List<string>();
    foreach (var p in await b.Pedidos.AsNoTracking().ToListAsync())
    {
        var cliente = await b.Clientes.AsNoTracking().FirstAsync(c => c.Id == p.ClienteId);
        linhas.Add($"{cliente.Nome}: {p.Total}");
    }
    return linhas.Count;
});

await Medir("uma consulta só", async b =>
    (await b.Pedidos.Select(p => $"{p.Cliente.Nome}: {p.Total}").ToListAsync()).Count);

static async Task Medir(string nome, Func<LavanderiaDb, Task<int>> tela)
{
    using (var aquece = new LavanderiaDb()) await tela(aquece);   // a primeira vez é sempre mais lenta

    using var b = new LavanderiaDb();
    LavanderiaDb.Consultas = 0;
    var t = Stopwatch.StartNew();
    var linhas = await tela(b);
    Console.WriteLine($"{nome}: {linhas} linhas, {LavanderiaDb.Consultas} consultas, {t.ElapsedMilliseconds} ms");
}

class Cliente { public int Id { get; set; } public required string Nome { get; set; } public List<Pedido> Pedidos { get; } = []; }
class Pedido { public int Id { get; set; } public int ClienteId { get; set; } public Cliente Cliente { get; set; } = null!; public decimal Total { get; set; } }

class LavanderiaDb : DbContext
{
    public static int Consultas;
    public DbSet<Cliente> Clientes => Set<Cliente>();
    public DbSet<Pedido> Pedidos => Set<Pedido>();
    protected override void OnConfiguring(DbContextOptionsBuilder o) => o
        .UseNpgsql("Host=localhost;Database=lavanderia;Username=rute;Password=segredo")
        .LogTo(_ => Consultas++, [RelationalEventId.CommandExecuted]);
}
```

O resultado:

```text saída
consulta no laço: 500 linhas, 501 consultas, 431 ms
uma consulta só: 500 linhas, 1 consultas, 2 ms
```

E isso com o banco **na mesma máquina**, onde a viagem quase não custa. Em produção, cada ida atravessa a rede. Com 2 milissegundos por viagem, 500 idas já são um segundo inteiro de espera.

## Onde ele se esconde

| Lugar | Sinal |
| --- | --- |
| `foreach` com `await banco…` dentro | O mais visível |
| Um método inocente, como `CalcularTotal(pedido)`, que consulta | Visto de fora, ninguém sabe |
| Carregamento preguiçoso | `pedido.Cliente.Nome` dispara a consulta em silêncio |
| `.Select(p => Buscar(p.Id))` com `Task.WhenAll` | Estoura: o contexto não aceita duas ao mesmo tempo |
| Uma API chamando outra, item por item | O mesmo problema, com HTTP |

## Como resolver

1. **Projetar** com `Select`, como no exemplo. Serve para telas.
2. **`Include`**, quando você vai alterar os objetos.
3. **Buscar os ligados de uma vez**, quando não há relacionamento no modelo:

```csharp trecho
var ids = pedidos.Select(p => p.ClienteId).Distinct().ToList();
var clientes = await banco.Clientes
    .Where(c => ids.Contains(c.Id))
    .ToDictionaryAsync(c => c.Id);

foreach (var p in pedidos)
    Console.WriteLine(clientes[p.ClienteId].Nome);   // já está na memória
```

Duas consultas, qualquer que seja o tamanho da lista.

## Como perceber antes do cliente

- Deixe o SQL aparecer no log em desenvolvimento. A mesma consulta repetida vinte vezes salta aos olhos.
- Em um teste, conte os comandos como fez o exemplo, e falhe se passar de um limite.
- Em produção, o [rastreamento distribuído](/conceitos/rastreamento-com-opentelemetry-no-dotnet) mostra dezenas de tracinhos iguais, em fila.

> [!nao] Nem toda repetição é N+1
>
> Três consultas diferentes para montar uma tela estão bem. O problema é o número **crescer com a quantidade de itens**. Teste com 10 e com 100: se as consultas aumentaram, achou.

> [!atencao] Cuidado com o remédio
>
> Trocar tudo por um `Include` gigante, com cinco listas, resolve o número de viagens e cria outro problema: linhas multiplicadas. Peça só o que a tela mostra.
