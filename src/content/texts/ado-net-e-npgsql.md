> [!definicao]
>
> **ADO.NET** é o jeito mais básico de falar com um banco no .NET. São três peças: a **conexão**, o **comando** e o **leitor**. EF Core e Dapper usam exatamente isso por baixo.

> [!analogia] Ligar para o fornecedor
>
> Você **disca** o número (conexão), **faz o pedido** (comando) e anota a resposta **item por item** enquanto a pessoa dita (leitor). No fim, **desliga**. Um secretário faria tudo por você, e é isso que um ORM é. Saber ligar sozinho ajuda no dia em que o secretário se enrola.

```animacao
ligar-para-o-fornecedor-cs
```

## As três peças

```csharp adonet.cs
#:package Npgsql@10.*
using Npgsql;

await using var banco = NpgsqlDataSource.Create(
    "Host=localhost;Database=lavanderia;Username=rute;Password=segredo");

await using (var criar = banco.CreateCommand("""
    CREATE TABLE pedidos (
        id int GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
        cliente text NOT NULL,
        total numeric(10,2) NOT NULL,
        observacao text)
    """))
{
    await criar.ExecuteNonQueryAsync();
}

// um comando com parâmetros, e o número novo de volta
await using (var inserir = banco.CreateCommand(
    "INSERT INTO pedidos (cliente, total, observacao) VALUES ($1, $2, $3) RETURNING id"))
{
    inserir.Parameters.AddWithValue("Ana");
    inserir.Parameters.AddWithValue(38.50m);
    inserir.Parameters.AddWithValue(DBNull.Value);
    Console.WriteLine($"novo pedido: {await inserir.ExecuteScalarAsync()}");
}

// ler, linha por linha
await using var ler = banco.CreateCommand("SELECT id, cliente, total, observacao FROM pedidos WHERE total > $1");
ler.Parameters.AddWithValue(10m);

await using var leitor = await ler.ExecuteReaderAsync();
while (await leitor.ReadAsync())
{
    var observacao = leitor.IsDBNull(3) ? "(nenhuma)" : leitor.GetString(3);
    Console.WriteLine($"{leitor.GetInt32(0)} | {leitor.GetString(1)} | {leitor.GetDecimal(2)} | {observacao}");
}
```

O resultado:

```text saída
novo pedido: 1
1 | Ana | 38,50 | (nenhuma)
```

O nulo do banco não é o `null` do C#: é `DBNull`. Esquecer o `IsDBNull` dá erro na primeira linha sem observação, e é o tropeço clássico de quem faz à mão.

## Os três jeitos de executar

| Método | Devolve | Para |
| --- | --- | --- |
| `ExecuteNonQueryAsync` | Quantas linhas mudaram | `INSERT`, `UPDATE`, `DELETE`, criar tabela |
| `ExecuteScalarAsync` | Um valor só | Contagem, número gerado |
| `ExecuteReaderAsync` | As linhas, uma a uma | `SELECT` |

O leitor não carrega tudo na memória. Dá para percorrer dez milhões de linhas gastando pouco, desde que você não as guarde em uma lista.

## O DataSource

`NpgsqlDataSource` é criado **uma vez** e vale para o programa todo. Ele tem dentro o estoque de conexões abertas. Em uma API:

```csharp trecho
builder.Services.AddNpgsqlDataSource(builder.Configuration.GetConnectionString("Lavanderia")!);

app.MapGet("/total", async (NpgsqlDataSource banco) =>
{
    await using var c = banco.CreateCommand("SELECT count(*) FROM pedidos");
    return (long)(await c.ExecuteScalarAsync())!;
});
```

O método vem do pacote `Npgsql.DependencyInjection`.

## Onde ele ganha: carga em massa

O PostgreSQL tem o comando `COPY`, feito para receber muitas linhas de uma vez:

```csharp copia.cs
#:package Npgsql@10.*
using System.Diagnostics;
using Npgsql;
using NpgsqlTypes;

await using var banco = NpgsqlDataSource.Create(
    "Host=localhost;Database=lavanderia;Username=rute;Password=segredo");
await using (var c = banco.CreateCommand("CREATE TABLE leituras (maquina int, graus real)")) await c.ExecuteNonQueryAsync();

await using var conexao = await banco.OpenConnectionAsync();

var t = Stopwatch.StartNew();
for (var i = 0; i < 5_000; i++)
{
    await using var c = new NpgsqlCommand("INSERT INTO leituras VALUES ($1, $2)", conexao);
    c.Parameters.AddWithValue(i % 10);
    c.Parameters.AddWithValue(40f);
    await c.ExecuteNonQueryAsync();
}
Console.WriteLine($"um INSERT por linha: 5.000 linhas em {t.ElapsedMilliseconds} ms");

t.Restart();
await using (var copia = await conexao.BeginBinaryImportAsync("COPY leituras FROM STDIN (FORMAT BINARY)"))
{
    for (var i = 0; i < 500_000; i++)
    {
        await copia.StartRowAsync();
        await copia.WriteAsync(i % 10, NpgsqlDbType.Integer);
        await copia.WriteAsync(40f, NpgsqlDbType.Real);
    }
    await copia.CompleteAsync();
}
Console.WriteLine($"COPY: 500.000 linhas em {t.ElapsedMilliseconds} ms");
```

O resultado:

```text saída
um INSERT por linha: 5.000 linhas em 1234 ms
COPY: 500.000 linhas em 196 ms
```

Cem vezes mais linhas, em menos tempo. Sem o `CompleteAsync`, a cópia inteira é desfeita.

## Nas outras bases

As classes mudam de nome e têm a mesma forma: `SqlConnection` no SQL Server, `SqliteConnection` no SQLite. Todas herdam de `DbConnection`, `DbCommand` e `DbDataReader`.

> [!nao] Conexão que fica aberta
>
> Sem `await using`, a conexão não volta para o estoque. Depois de cem pedidos, a API para de responder, com a mensagem *connection pool has been exhausted*. Regra: abriu, `await using`.

> [!atencao] Não escreva isto em toda tela
>
> É bom conhecer e ruim de repetir. Use ADO.NET puro na carga em massa e em casos especiais. Para o resto, [Dapper](/conceitos/dapper-no-aspnet) ou EF Core fazem o mesmo com uma linha.
