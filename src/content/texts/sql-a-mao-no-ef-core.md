> [!definicao]
>
> O LINQ cobre a maior parte das consultas. Para o resto, como funções de janela, busca por texto ou um recurso do seu banco, o EF deixa você **escrever o SQL** e ainda cuida de abrir a conexão, passar os valores com segurança e montar os objetos.

> [!analogia] Falar direto com o motorista
>
> O aplicativo de transporte resolve quase todas as viagens. Um dia, a rua está fechada, e você **fala direto com o motorista**: "vire ali, depois da padaria". Você continua no mesmo carro, com o mesmo seguro. Só a instrução é que foi dada por você.

```animacao
falar-com-o-motorista-cs
```

## As três portas

```csharp sqlamao.cs
#:package Npgsql.EntityFrameworkCore.PostgreSQL@10.*
#:property PublishAot=false
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Diagnostics;

using var banco = new LavanderiaDb();
banco.Database.EnsureCreated();
banco.AddRange(
    new Pedido { Cliente = "Ana", Total = 38m }, new Pedido { Cliente = "Ana", Total = 90m },
    new Pedido { Cliente = "Davi", Total = 12m }, new Pedido { Cliente = "Célia", Total = 55m });
banco.SaveChanges();

var minimo = 30m;

Console.WriteLine("### 1. FromSql, com LINQ por cima");
var caros = await banco.Pedidos
    .FromSql($"""SELECT * FROM "Pedidos" WHERE "Total" > {minimo}""")
    .OrderBy(p => p.Cliente)
    .ToListAsync();
Console.WriteLine($">>> {caros.Count} pedidos");

Console.WriteLine("### 2. SqlQuery, com um formato seu");
var maiores = await banco.Database.SqlQuery<Maior>($"""
    SELECT "Cliente", "Total", rank() OVER (ORDER BY "Total" DESC)::int AS "Posicao"
    FROM "Pedidos"
    """).Where(m => m.Posicao <= 2).ToListAsync();
foreach (var m in maiores) Console.WriteLine($">>> {m.Posicao}º {m.Cliente}: {m.Total}");

Console.WriteLine("### 3. ExecuteSql, sem resposta");
var nome = "O'Hara";
var linhas = await banco.Database.ExecuteSqlAsync($"""UPDATE "Pedidos" SET "Cliente" = {nome} WHERE "Id" = {3}""");
Console.WriteLine($">>> {linhas} linha mudou");

record Maior(string Cliente, decimal Total, int Posicao);

class Pedido { public int Id { get; set; } public required string Cliente { get; set; } public decimal Total { get; set; } }

class LavanderiaDb : DbContext
{
    public DbSet<Pedido> Pedidos => Set<Pedido>();
    protected override void OnConfiguring(DbContextOptionsBuilder o) => o
        .UseNpgsql("Host=localhost;Database=lavanderia;Username=rute;Password=segredo")
        .EnableSensitiveDataLogging()
        .LogTo(Console.WriteLine, [RelationalEventId.CommandExecuted]);
}
```

O resultado:

```text saída
### 1. FromSql, com LINQ por cima
-- p0='30'
SELECT p."Id", p."Cliente", p."Total"
FROM (
    SELECT * FROM "Pedidos" WHERE "Total" > @p0
) AS p
ORDER BY p."Cliente"
>>> 3 pedidos
### 2. SqlQuery, com um formato seu
SELECT m."Cliente", m."Posicao", m."Total"
FROM (
    SELECT "Cliente", "Total", rank() OVER (ORDER BY "Total" DESC)::int AS "Posicao"
    FROM "Pedidos"
) AS m
WHERE m."Posicao" <= 2
>>> 1º Ana: 90
>>> 2º Célia: 55
### 3. ExecuteSql, sem resposta
-- @p0='O'Hara', @p1='3'
UPDATE "Pedidos" SET "Cliente" = @p0 WHERE "Id" = @p1
>>> 1 linha mudou
```

Parece que o valor foi colado no texto, por causa do `$`. Não foi. O EF separou: no SQL ficou `@p0`, e o valor foi **à parte**. O nome com apóstrofo passou sem problema. E no primeiro caso o `OrderBy` em C# entrou por fora do seu SQL.

## Seguro e perigoso, lado a lado

```csharp trecho
// seguro: o EF recebe o texto e os valores separados
banco.Pedidos.FromSql($"SELECT * FROM pedidos WHERE cliente = {nome}");

// perigoso: o texto já chega colado, e o valor pode mudar o sentido do comando
banco.Pedidos.FromSqlRaw("SELECT * FROM pedidos WHERE cliente = '" + nome + "'");
```

A segunda forma é a falha de [injeção de SQL](/conceitos/sql-injection-e-parametros-em-csharp). O compilador costuma avisar com o código `EF1002`. Trate esse aviso como erro.

Nome de **coluna** ou de tabela não pode ser parâmetro em banco nenhum. Se a ordenação vem da tela, escolha de uma lista fechada, com `switch`.

## Qual porta usar

| Método | Devolve | Uso |
| --- | --- | --- |
| `FromSql` | Entidades, rastreadas | Filtro que o LINQ não faz |
| `Database.SqlQuery<T>` | Qualquer classe ou valor | Relatório |
| `Database.ExecuteSql` | Quantas linhas mudaram | Comando em massa, função do banco |

Para `SqlQuery` de um valor só, como `SqlQuery<int>`, a coluna precisa se chamar `Value` se você for continuar com LINQ.

## Consultas guardadas no banco

Um relatório complicado pode morar no banco como *view*. O EF lê como se fosse tabela, sem chave e sem gravação:

```csharp trecho
modelo.Entity<ResumoDoMes>().HasNoKey().ToView("resumo_do_mes");
```

> [!nao] FromSql precisa de todas as colunas
>
> Ele monta a entidade inteira. Se o seu `SELECT` esquecer uma, estoura com *The required column was not present*. Quer só algumas? Use `SqlQuery` com um tipo menor.

> [!atencao] SQL à mão não some sozinho
>
> Renomeou a coluna no C#? O compilador não vê o texto. Junte esses comandos em poucos lugares e cubra cada um com um teste em [banco de verdade](/conceitos/testar-com-banco-real-usando-testcontainers-no-dotnet).
