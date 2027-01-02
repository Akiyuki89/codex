> [!definicao]
>
> Um **repositório** finge ser uma **coleção** de objetos e esconde o banco. Uma **unidade de trabalho** junta várias mudanças e salva **de uma vez**. O EF Core já é as duas coisas: o `DbSet` e o `DbContext`. A pergunta é se você precisa de **mais uma** camada.

> [!analogia] A bibliotecária da bibliotecária
>
> Você pede um livro à bibliotecária, e ela busca. Agora imagine pôr **outra pessoa** na frente dela, que só repete o seu pedido e traz o que ela der. Não ajudou. Diferente é a **curadora**, que ouve "o material da aula de sexta" e sabe quais cinco livros juntar. Essa acrescenta algo.

```animacao
bibliotecaria-e-curadora-cs
```

## A camada que só repete

```csharp trecho: evite
public interface IRepository<T>
{
    Task<T?> GetByIdAsync(int id);
    Task<List<T>> GetAllAsync();
    Task AddAsync(T item);
    void Update(T item);
    void Delete(T item);
}
```

É o **repositório genérico**, e está em milhares de projetos. Ele repete o `DbSet`, e perde pelo caminho:

- `Include` e `Select`: a consulta traz colunas e linhas demais, ou cai no [N+1](/conceitos/o-problema-n-1-no-ef-core).
- `GetAllAsync` em uma tabela de um milhão de linhas.
- `ExecuteUpdate`, `AsNoTracking`, paginação.

Aí alguém devolve `IQueryable<T>` para recuperar tudo isso, e o "esconder o banco" foi embora.

## A que acrescenta

```csharp pedidos.cs
#:package Npgsql.EntityFrameworkCore.PostgreSQL@10.*
#:property PublishAot=false
using Microsoft.EntityFrameworkCore;

await using (var banco = new LavanderiaDb())
{
    await banco.Database.EnsureCreatedAsync();
    var novo = new Pedido { Cliente = "Ana" };
    novo.Por("camisa", 9m); novo.Por("vestido", 38m);

    IPedidos pedidos = new Pedidos(banco);
    pedidos.Adicionar(novo);
    await banco.SaveChangesAsync();   // a unidade de trabalho: pedido e peças, juntos
}

await using (var banco = new LavanderiaDb())
{
    IPedidos pedidos = new Pedidos(banco);
    var p = await pedidos.DoBalcaoAsync(1) ?? throw new("sumiu");
    p.Por("meia", 2m);                // a regra está no pedido
    await banco.SaveChangesAsync();
    Console.WriteLine($"{p.Cliente}: {p.Pecas.Count} peças, R$ {p.Total:0.00}");
}

public interface IPedidos   // mora junto da regra, com palavras do negócio
{
    Task<Pedido?> DoBalcaoAsync(int id);
    void Adicionar(Pedido p);
}

class Pedidos(LavanderiaDb banco) : IPedidos
{
    public Task<Pedido?> DoBalcaoAsync(int id) =>          // sempre com as peças: um pedido nunca vem pela metade
        banco.Pedidos.Include(p => p.Pecas).SingleOrDefaultAsync(p => p.Id == id);
    public void Adicionar(Pedido p) => banco.Add(p);
}

public class Peca { public int Id { get; set; } public required string Nome { get; set; } public decimal Preco { get; set; } }

public class Pedido
{
    public int Id { get; set; }
    public required string Cliente { get; set; }
    public List<Peca> Pecas { get; } = [];
    public decimal Total => Pecas.Sum(p => p.Preco);
    public void Por(string nome, decimal preco)
    {
        if (Pecas.Count >= 50) throw new InvalidOperationException("cesto cheio");
        Pecas.Add(new() { Nome = nome, Preco = preco });
    }
}

class LavanderiaDb : DbContext
{
    public DbSet<Pedido> Pedidos => Set<Pedido>();
    protected override void OnConfiguring(DbContextOptionsBuilder o) =>
        o.UseNpgsql("Host=localhost;Database=lavanderia;Username=rute;Password=segredo");
}
```

```bash
dotnet run pedidos.cs
```

```text saída
Ana: 3 peças, R$ 49,00
```

O `DoBalcaoAsync` garante uma coisa: o pedido vem **sempre com as peças**, e por isso a regra do cesto cheio nunca se engana. Isso o `DbSet` sozinho não promete.

## Precisa ou não?

```ramos
O que tenho na mão?
API que guarda e busca, regras poucas -> Use o DbContext direto
Regras que dependem do objeto inteiro -> Um repositório por agregado
A regra não pode conhecer o EF -> Interface junto da regra, EF do outro lado
Uma lista para a tela -> Consulta direta, com Select e AsNoTracking
```

O quarto caminho convive com os outros. Montar o agregado completo para mostrar três colunas é desperdício.

## E a unidade de trabalho?

O `DbContext` **acumula** tudo o que mudou, e o `SaveChanges` grava em uma transação. Uma classe `UnitOfWork` com um `CommitAsync` que chama o `SaveChangesAsync` só vale para manter a regra sem conhecer o EF. Nesse caso, uma interface de uma linha chega:

```csharp trecho
public interface IUnidadeDeTrabalho { Task SalvarAsync(CancellationToken c = default); }
```

Um erro frequente é cada repositório chamar `SaveChanges` por conta própria. Três repositórios, três transações, e um pedido gravado sem as peças.

> [!nao] "Para poder testar"
>
> Era o argumento clássico: trocar o repositório por um dublê. Hoje, um [PostgreSQL em contêiner](/conceitos/testar-com-banco-real-usando-testcontainers-no-dotnet) sobe em segundos e testa a consulta **de verdade**.

> [!atencao] Nomes que contam
>
> `DoBalcaoAsync`, `AtrasadosDaLoja`, `ParaFaturar`. Se os métodos do seu repositório parecem com os do `DbSet`, ele ainda não merece existir.
