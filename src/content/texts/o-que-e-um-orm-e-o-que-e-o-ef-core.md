> [!definicao]
>
> O banco de dados guarda **tabelas**, com linhas e colunas. O C# trabalha com **objetos**, que têm propriedades e listas. Um **ORM** (*Object-Relational Mapper*, mapeador objeto-relacional) traduz de um lado para o outro. O do .NET se chama **Entity Framework Core**, ou EF Core.

> [!analogia] A intérprete
>
> A Rute contratou uma fornecedora estrangeira. Nenhuma das duas fala a língua da outra, então há uma **intérprete** na sala. A Rute diz "quero os pedidos prontos", a intérprete fala na outra língua, ouve a resposta e traz de volta **já em português**. A Rute não precisa falar a outra língua, mas quem entende um pouco percebe quando a tradução ficou enrolada.

```animacao
interprete-do-banco-cs
```

## Sem ORM

Este é o trabalho feito à mão, com a biblioteca básica do .NET:

```csharp trecho
await using var comando = new NpgsqlCommand(
    "SELECT id, cliente, total FROM pedidos WHERE total > @minimo", conexao);
comando.Parameters.AddWithValue("minimo", 30m);

var pedidos = new List<Pedido>();
await using var leitor = await comando.ExecuteReaderAsync();
while (await leitor.ReadAsync())
    pedidos.Add(new Pedido
    {
        Id = leitor.GetInt32(0),
        Cliente = leitor.GetString(1),
        Total = leitor.GetDecimal(2),
    });
```

Funciona, e é rápido. Mas repita isso para cada tabela, cada consulta e cada gravação. Se uma coluna mudar de nome, o texto do SQL continua compilando e quebra só ao rodar.

## Com EF Core

```csharp pedidos.cs
#:package Npgsql.EntityFrameworkCore.PostgreSQL@10.*
#:property PublishAot=false
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Diagnostics;

using var banco = new LavanderiaDb();
banco.Database.EnsureCreated();          // cria as tabelas, para estudar

banco.Pedidos.Add(new Pedido { Cliente = "Ana", Total = 38m });
banco.Pedidos.Add(new Pedido { Cliente = "Davi", Total = 12m });
banco.SaveChanges();

var grandes = banco.Pedidos.Where(p => p.Total > 30).ToList();
Console.WriteLine($">>> {grandes[0].Cliente}: {grandes[0].Total:C}");

class Pedido
{
    public int Id { get; set; }
    public required string Cliente { get; set; }
    public decimal Total { get; set; }
}

class LavanderiaDb : DbContext
{
    public DbSet<Pedido> Pedidos => Set<Pedido>();

    protected override void OnConfiguring(DbContextOptionsBuilder opcoes) => opcoes
        .UseNpgsql("Host=localhost;Database=lavanderia;Username=rute;Password=segredo")
        .LogTo(Console.WriteLine, [RelationalEventId.CommandExecuted]); // mostra o SQL
}
```

O resultado:

```text saída
-- @p0='?', @p1='?', @p2='?', @p3='?'
INSERT INTO "Pedidos" ("Cliente", "Total")
VALUES (@p0, @p1)
RETURNING "Id";
INSERT INTO "Pedidos" ("Cliente", "Total")
VALUES (@p2, @p3)
RETURNING "Id";
SELECT p."Id", p."Cliente", p."Total"
FROM "Pedidos" AS p
WHERE p."Total" > 30.0
>>> Ana: R$ 38,00
```

Você não escreveu nenhum SQL. O `INSERT` e o `SELECT` acima foram escritos pelo EF Core, e a linha `LogTo` deixou você ver. Neste módulo, as saídas mostram o SQL sem o cabeçalho de cada registro e sem a criação das tabelas, para caber na tela.

## O que ele faz por você

| Trabalho | Como |
| --- | --- |
| Ler e montar objetos | [Consultas com LINQ](/conceitos/consultar-com-linq-no-ef-core) |
| Gravar só o que mudou | [Rastreamento de mudanças](/conceitos/rastreamento-de-mudancas-e-asnotracking-no-ef-core) |
| Ligar pedido, cliente e peças | [Relacionamentos](/conceitos/relacionamentos-no-ef-core) |
| Criar e alterar tabelas | [Migrations](/conceitos/migrations-no-ef-core) |
| Proteger contra injeção de SQL | Valores viram parâmetros, sempre |

## E o que ele não faz

- **Não dispensa o SQL.** Uma consulta lenta se resolve olhando o SQL que saiu.
- **Não escolhe índices** para as suas consultas.
- **Não é o mais veloz** para carregar um milhão de linhas de uma vez.

Nesses casos, dá para misturar: EF Core no dia a dia e [SQL à mão](/conceitos/sql-a-mao-no-ef-core) ou [Dapper](/conceitos/dapper-no-aspnet) no relatório pesado.

## Com quais bancos

PostgreSQL, SQL Server, SQLite, MySQL, Oracle, Cosmos DB e outros. Cada um tem o seu pacote, chamado **provedor**. O código C# muda pouco; o SQL que sai muda bastante.

> [!nao] Entity Framework sem o Core
>
> Tutoriais antigos falam do Entity Framework 6, do .NET Framework. O nome é parecido, e muita coisa é diferente. Se o exemplo usa `System.Data.Entity`, é o antigo. O atual usa `Microsoft.EntityFrameworkCore`.

> [!atencao] Ligue o log no primeiro dia
>
> Trabalhar com ORM sem ver o SQL é dirigir sem olhar o painel. Em desenvolvimento, deixe o SQL aparecer. Quase todo problema de lentidão fica visível ali.
