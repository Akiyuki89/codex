> [!definicao]
>
> Às vezes uma regra **não é de ninguém** em particular: a transferência de pontos envolve dois clientes. Ela vai para um **serviço de domínio**. E quando algo importante acontece, a entidade anota um **evento de domínio**, para outros reagirem.

> [!analogia] O juiz e o apito
>
> Em um jogo, a regra do impedimento envolve **vários** jogadores. Nenhum deles decide sozinho: existe o **juiz**, que não joga nem tem time. Quando a falta acontece, ele **apita**. O placar, a súmula e a torcida reagem ao apito, e o juiz não precisa telefonar para ninguém.

```animacao
juiz-e-apito-cs
```

## O juiz

```csharp pontos.cs
var ana = new Cliente("Ana", pontos: 120);
var davi = new Cliente("Davi", pontos: 10);

Console.WriteLine(Transferencia.Fazer(ana, davi, 50) ?? "feita");
Console.WriteLine(Transferencia.Fazer(davi, ana, 500) ?? "feita");
Console.WriteLine($"Ana {ana.Pontos}, Davi {davi.Pontos}");
foreach (var fato in ana.Fatos) Console.WriteLine(fato);

public record PontosTransferidos(string De, string Para, int Quantos);

public class Cliente(string nome, int pontos)
{
    readonly List<object> fatos = [];
    public string Nome { get; } = nome;
    public int Pontos { get; private set; } = pontos;
    public IReadOnlyList<object> Fatos => fatos;
    internal void Mudar(int quanto) => Pontos += quanto;
    internal void Anotar(object fato) => fatos.Add(fato);
}

public static class Transferencia   // a regra não é da Ana nem do Davi
{
    const int Minimo = 20;

    public static string? Fazer(Cliente de, Cliente para, int quantos)
    {
        if (de == para) return "é a mesma pessoa";
        if (quantos < Minimo) return $"o mínimo é {Minimo}";
        if (de.Pontos < quantos) return $"{de.Nome} só tem {de.Pontos}";
        de.Mudar(-quantos);
        para.Mudar(quantos);
        de.Anotar(new PontosTransferidos(de.Nome, para.Nome, quantos));
        return null;
    }
}
```

```bash
dotnet run pontos.cs
```

```text saída
feita
Davi só tem 60
Ana 70, Davi 60
PontosTransferidos { De = Ana, Para = Davi, Quantos = 50 }
```

Sem dependências, uma classe `static` serve. Se ele precisar de uma tabela de limites, recebe o valor **pronto**, e continua sem conhecer o banco.

## Serviço de domínio ou caso de uso?

| | Serviço de domínio | [Caso de uso](/conceitos/casos-de-uso-em-csharp) |
| --- | --- | --- |
| Faz | **Decide** | **Coordena** |
| Conhece | Entidades e valores | Repositório, relógio, transação |
| Exemplo | Pode transferir? Quanto sobra? | Buscar os dois, pedir a transferência, salvar |

E antes de criar o serviço, tente a entidade. "Pode cancelar?" é pergunta para o **pedido**. Serviço demais esvazia os objetos.

## Publicar ao salvar

A entidade anota. Quem publica é um interceptador do EF Core, e ninguém precisa lembrar:

```csharp fidelidade.cs
#:package Npgsql.EntityFrameworkCore.PostgreSQL@10.*
#:property PublishAot=false
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Diagnostics;

await using var banco = new LavanderiaDb();
await banco.Database.EnsureCreatedAsync();
banco.Add(new Cliente { Id = 1, Nome = "Ana" });
var pedido = new Pedido { Id = 7, ClienteId = 1, Total = 38m };
banco.Add(pedido);
await banco.SaveChangesAsync();

pedido.Fechar();
await banco.SaveChangesAsync();   // salva o pedido E os pontos, juntos

await using var outro = new LavanderiaDb();
Console.WriteLine($"Ana tem {(await outro.Clientes.SingleAsync()).Pontos} pontos");

record PedidoFechado(int ClienteId, decimal Total);

abstract class Entidade { public List<object> Fatos { get; } = []; }
class Cliente : Entidade { public int Id { get; set; } public required string Nome { get; set; } public int Pontos { get; set; } }
class Pedido : Entidade
{
    public int Id { get; set; } public int ClienteId { get; set; } public decimal Total { get; set; } public bool Fechado { get; private set; }
    public void Fechar() { Fechado = true; Fatos.Add(new PedidoFechado(ClienteId, Total)); }
}

class TocarOApito : SaveChangesInterceptor
{
    public override async ValueTask<InterceptionResult<int>> SavingChangesAsync(DbContextEventData e, InterceptionResult<int> r, CancellationToken c = default)
    {
        var banco = (LavanderiaDb)e.Context!;
        var entidades = banco.ChangeTracker.Entries<Entidade>().Select(x => x.Entity).Where(x => x.Fatos.Count > 0).ToList();
        foreach (var fato in entidades.SelectMany(x => x.Fatos).ToList())
            if (fato is PedidoFechado f)   // em um sistema maior: procure os ouvintes no contêiner
                (await banco.Clientes.FindAsync([f.ClienteId], c))!.Pontos += (int)f.Total;
        entidades.ForEach(x => x.Fatos.Clear());
        return r;
    }
}

class LavanderiaDb : DbContext
{
    public DbSet<Cliente> Clientes => Set<Cliente>();
    public DbSet<Pedido> Pedidos => Set<Pedido>();
    protected override void OnModelCreating(ModelBuilder m) { m.Entity<Cliente>().Ignore(x => x.Fatos); m.Entity<Pedido>().Ignore(x => x.Fatos); }
    protected override void OnConfiguring(DbContextOptionsBuilder o) => o
        .UseNpgsql("Host=localhost;Database=lavanderia;Username=rute;Password=segredo")
        .AddInterceptors(new TocarOApito());
}
```

```bash
dotnet run fidelidade.cs
```

```text saída
Ana tem 38 pontos
```

## Antes ou depois?

Este interceptador age em `SavingChanges`, **antes** da gravação, e por isso as duas mudanças entram na mesma transação. Serve para reações no **mesmo banco**. Para SMS, e-mail e fila, o lugar é a [outbox](/conceitos/outbox-em-csharp).

> [!nao] Evento de domínio e de integração
>
> O primeiro circula **dentro** do programa e pode mudar à vontade. O segundo vai para **outros sistemas** e é um contrato público. Não publique a mesma classe nos dois: um dia você renomeia um campo e quebra o vizinho.

> [!atencao] Nome no passado, com o que interessa
>
> `PedidoFechado(ClienteId, Total)` conta o fato e leva o necessário. `PedidoAtualizado` obriga cada ouvinte a descobrir o que mudou.
