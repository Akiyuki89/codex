> [!definicao]
>
> O **`DbContext`** é a sua **sessão de trabalho** com o banco: por ele você busca, altera e grava. Cada **`DbSet<T>`** dentro dele é a porta para **uma tabela**.

> [!analogia] A mesa e as gavetas
>
> O `DbContext` é uma **mesa de trabalho**. Cada gaveta (`DbSet`) guarda um tipo de ficha. Você tira as fichas, rabisca em cima da mesa e, no fim, diz "**guarda tudo**". Terminou o atendimento, limpa-se a mesa. Ninguém usa a mesma mesa por uma semana, nem duas pessoas rabiscam nela ao mesmo tempo.

```animacao
mesa-e-gavetas-cs
```

## Uma classe sua

```csharp contexto.cs
#:package Npgsql.EntityFrameworkCore.PostgreSQL@10.*
#:property PublishAot=false
using Microsoft.EntityFrameworkCore;

using (var banco = new LavanderiaDb())
{
    banco.Database.EnsureCreated();
    banco.Clientes.Add(new Cliente { Nome = "Ana" });
    banco.Maquinas.Add(new Maquina { Nome = "Gigante", Quilos = 18 });

    Console.WriteLine($"antes de salvar: {Contar()} cliente(s) no banco");
    var linhas = banco.SaveChanges();
    Console.WriteLine($"SaveChanges gravou {linhas} linhas");
    Console.WriteLine($"depois de salvar: {Contar()} cliente(s) no banco");
}

static int Contar()
{
    using var outra = new LavanderiaDb();   // outra mesa, outra conversa
    return outra.Clientes.Count();
}

class Cliente { public int Id { get; set; } public required string Nome { get; set; } }
class Maquina { public int Id { get; set; } public required string Nome { get; set; } public int Quilos { get; set; } }

class LavanderiaDb : DbContext
{
    public DbSet<Cliente> Clientes => Set<Cliente>();
    public DbSet<Maquina> Maquinas => Set<Maquina>();

    protected override void OnConfiguring(DbContextOptionsBuilder opcoes) =>
        opcoes.UseNpgsql("Host=localhost;Database=lavanderia;Username=rute;Password=segredo");
}
```

O resultado:

```text saída
antes de salvar: 0 cliente(s) no banco
SaveChanges gravou 2 linhas
depois de salvar: 1 cliente(s) no banco
```

`Add` só pôs a ficha na mesa. O banco soube dela no **`SaveChanges`**, que gravou as duas de uma vez.

## Em uma API

Ali você não escreve `new`. O contexto entra pela [injeção de dependências](/conceitos/injecao-de-dependencia-no-aspnet):

```csharp trecho
builder.Services.AddDbContext<LavanderiaDb>(o =>
    o.UseNpgsql(builder.Configuration.GetConnectionString("Lavanderia")));

app.MapGet("/clientes", (LavanderiaDb banco) => banco.Clientes.ToListAsync());

class LavanderiaDb(DbContextOptions<LavanderiaDb> opcoes) : DbContext(opcoes)
{
    public DbSet<Cliente> Clientes => Set<Cliente>();
}
```

O endereço do banco sai da configuração, e não do código.

## Quanto tempo vive

**Uma mesa por atendimento**

```fluxo
Chega um pedido HTTP | O ASP.NET cria um DbContext
O endpoint usa | Busca, altera, SaveChanges
A resposta sai | O contexto é descartado
A conexão volta | Fica no estoque para o próximo
```

`AddDbContext` registra como **scoped**, que é isso mesmo: um por pedido.

| Situação | Como obter |
| --- | --- |
| Endpoint ou controller | Receber no parâmetro ou no construtor |
| Tarefa em segundo plano | Criar um escopo, ou `IDbContextFactory` |
| Várias consultas ao mesmo tempo | Um contexto para cada, com `IDbContextFactory` |
| Blazor Server | `IDbContextFactory`, um por operação |

## Dois ao mesmo tempo

O contexto não aceita duas tarefas juntas. `Task.WhenAll` com duas consultas no mesmo contexto estoura:

```text mensagem
A second operation was started on this context instance before a previous operation completed.
```

Faça uma de cada vez, com `await`, ou use um contexto para cada.

> [!nao] Contexto eterno
>
> Guardar um `DbContext` em um campo estático, ou registrá-lo como *singleton*, faz a mesa acumular fichas para sempre: a memória cresce, e os dados ficam velhos. Contexto é barato de criar. Crie, use e jogue fora.

> [!atencao] O nome da tabela
>
> O nome do `DbSet` vira o nome da tabela. Em PostgreSQL, maiúsculas obrigam a usar aspas no SQL: `"Clientes"`. O pacote `EFCore.NamingConventions` troca tudo para `clientes` e `data_de_entrega`.
