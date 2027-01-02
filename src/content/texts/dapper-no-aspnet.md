> [!definicao]
>
> **Dapper** é uma biblioteca pequena e gratuita que junta o SQL escrito por você com os seus objetos. Ele preenche os parâmetros, lê as linhas e monta a lista. Chamam de **micro-ORM** porque faz só essa parte.

> [!analogia] O entregador
>
> Com a intérprete (o EF Core), você diz o que quer e ela escreve. Com o **entregador**, a carta é **sua**, palavra por palavra. Ele leva, traz a resposta e ainda a deixa arrumada nas pastas. Não corrige a carta nem avisa que você esqueceu uma vírgula.

```animacao
entregador-de-cartas-cs
```

## Buscar, gravar, contar

```csharp pedidos.cs
#:package Npgsql@10.*
#:package Dapper@2.*
#:property PublishAot=false
using Dapper;
using Npgsql;

await using var banco = NpgsqlDataSource.Create("Host=localhost;Database=lavanderia;Username=rute;Password=segredo");
await using var conexao = await banco.OpenConnectionAsync();

await conexao.ExecuteAsync("""
    CREATE TABLE clientes (id int PRIMARY KEY, nome text NOT NULL);
    CREATE TABLE pedidos (id int GENERATED ALWAYS AS IDENTITY, cliente_id int, situacao text, total numeric(10,2));
    INSERT INTO clientes VALUES (1, 'Ana'), (2, 'Davi');
    """);

// uma lista de objetos: executa uma vez para cada
await conexao.ExecuteAsync(
    "INSERT INTO pedidos (cliente_id, situacao, total) VALUES (@ClienteId, @Situacao, @Total)",
    new[]
    {
        new { ClienteId = 1, Situacao = "pronto", Total = 38m },
        new { ClienteId = 1, Situacao = "lavando", Total = 90m },
        new { ClienteId = 2, Situacao = "pronto", Total = 12m },
    });

var prontos = await conexao.QueryAsync<Resumo>("""
    SELECT p.id, c.nome AS cliente, p.total
    FROM pedidos p JOIN clientes c ON c.id = p.cliente_id
    WHERE p.situacao = @situacao
    ORDER BY p.total DESC
    """, new { situacao = "pronto" });

foreach (var r in prontos) Console.WriteLine(r);

var soma = await conexao.ExecuteScalarAsync<decimal>("SELECT sum(total) FROM pedidos WHERE id = ANY(@ids)", new { ids = new[] { 1, 2 } });
Console.WriteLine($"soma: {soma}");

var nenhum = await conexao.QuerySingleOrDefaultAsync<Resumo>("SELECT 1 AS id, 'x' AS cliente, 0.0 AS total WHERE false");
Console.WriteLine($"não achou: {nenhum is null}");

record Resumo(int Id, string Cliente, decimal Total);
```

O resultado:

```text saída
Resumo { Id = 1, Cliente = Ana, Total = 38,00 }
Resumo { Id = 3, Cliente = Davi, Total = 12,00 }
soma: 128,00
não achou: True
```

O que era um laço com `ReadAsync`, `GetInt32` e `IsDBNull` virou uma linha.

## Os métodos

| Método | Devolve |
| --- | --- |
| `QueryAsync<T>` | Uma lista |
| `QuerySingleOrDefaultAsync<T>` | Um, ou nulo. Dois é erro |
| `QueryFirstOrDefaultAsync<T>` | O primeiro, ou nulo |
| `ExecuteAsync` | Quantas linhas mudaram |
| `ExecuteScalarAsync<T>` | Um valor |
| `QueryMultipleAsync` | Vários resultados em uma viagem |
| `QueryUnbufferedAsync<T>` | Linha a linha, sem guardar tudo |

## Objetos dentro de objetos

Com um `JOIN`, a linha traz pedido **e** cliente. Você diz onde um termina e o outro começa:

```csharp trecho
var pedidos = await conexao.QueryAsync<Pedido, Cliente, Pedido>(
    "SELECT p.id, p.total, c.id, c.nome FROM pedidos p JOIN clientes c ON c.id = p.cliente_id",
    (pedido, cliente) => { pedido.Cliente = cliente; return pedido; },
    splitOn: "id");
```

O `splitOn` é o nome da coluna em que o segundo objeto começa. Para telas, um tipo plano, como o `Resumo`, dispensa isso.

## Em uma API

```csharp trecho
app.MapGet("/pedidos/{id:int}", async (int id, NpgsqlDataSource banco) =>
{
    await using var c = await banco.OpenConnectionAsync();
    var pedido = await c.QuerySingleOrDefaultAsync<Resumo>(
        "SELECT id, cliente, total FROM resumo_pedidos WHERE id = @id", new { id });
    return pedido is null ? Results.NotFound() : Results.Ok(pedido);
});
```

## Nomes com sublinhado

Colunas como `data_entrega` não combinam sozinhas com `DataEntrega`. Uma linha, na partida, resolve para o programa todo:

```csharp trecho
Dapper.DefaultTypeMap.MatchNamesWithUnderscores = true;
```

> [!nao] Parâmetro, sempre
>
> `$"WHERE cliente = '{nome}'"` funciona com o Dapper, e abre a porta para [injeção de SQL](/conceitos/sql-injection-e-parametros-em-csharp). Ele só protege os valores que vão no **objeto de parâmetros**. Cuidado com o `$` antes das aspas.

> [!atencao] O SQL não é conferido
>
> Uma coluna com o nome errado só aparece ao rodar, e uma que você renomeou no objeto vem **vazia**, sem aviso. Cada consulta importante merece um teste com [banco real](/conceitos/testar-com-banco-real-usando-testcontainers-no-dotnet).
