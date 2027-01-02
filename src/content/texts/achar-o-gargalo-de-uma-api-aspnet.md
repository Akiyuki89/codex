> [!definicao]
>
> O **gargalo** é o pedaço mais estreito do caminho: todo o resto espera por ele. Melhorar qualquer outro lugar **não muda nada**. Achar o gargalo é seguir o tempo, com medição, até o ponto onde ele some.

> [!analogia] A ponte de uma faixa
>
> Há fila na estrada. A prefeitura alarga a avenida, antes da ponte. A fila **continua igual**, porque a ponte ainda tem uma faixa só. Antes de gastar o asfalto, alguém precisava subir no morro e olhar **onde os carros param**.

```animacao
ponte-de-uma-faixa-cs
```

## O caminho

**Uma volta**

```fluxo
Meça o todo -> Abra o tempo em partes -> Ataque a maior -> Mude uma coisa -> Meça de novo
```

## Um caso inteiro

A lista de pedidos está lenta. Vamos montar a cena, com 40 pedidos e três peças em cada um:

```csharp Program.cs
using System.Diagnostics;
using Dapper;
using Npgsql;

var builder = WebApplication.CreateBuilder(args);
builder.Logging.ClearProviders();
builder.Services.AddNpgsqlDataSource(builder.Configuration.GetConnectionString("Lavanderia")!);
var app = builder.Build();

await using (var c = app.Services.GetRequiredService<NpgsqlDataSource>().CreateConnection())
    await c.ExecuteAsync("""
        create table pedidos (id int primary key, cliente text);
        create table pecas (pedido_id int, nome text, preco numeric);
        insert into pedidos select i, 'cliente ' || i from generate_series(1, 20000) i;
        insert into pecas select p, 'peça ' || n, 9.90 from generate_series(1, 20000) p, generate_series(1, 3) n;
        analyze;
        """);

app.MapGet("/v1", async (NpgsqlDataSource banco) =>
{
    await using var c = await banco.OpenConnectionAsync();
    var pedidos = (await c.QueryAsync<Pedido>("select id, cliente from pedidos order by id limit 40")).ToList();
    foreach (var p in pedidos)                                               // uma pergunta por pedido
        p.Total = await c.ExecuteScalarAsync<decimal>("select sum(preco) from pecas where pedido_id = @Id", p);
    return pedidos;
});

app.MapPost("/indice", async (NpgsqlDataSource banco) =>
{
    await using var c = await banco.OpenConnectionAsync();
    await c.ExecuteAsync("create index if not exists pecas_do_pedido on pecas (pedido_id)");
});

app.MapGet("/v2", async (NpgsqlDataSource banco) =>
{
    await using var c = await banco.OpenConnectionAsync();
    return await c.QueryAsync<Pedido>("""
        select p.id, p.cliente, sum(x.preco) as total
        from (select id, cliente from pedidos order by id limit 40) p join pecas x on x.pedido_id = p.id
        group by p.id, p.cliente order by p.id
        """);
});
app.Run();

class Pedido { public int Id { get; set; } public string Cliente { get; set; } = ""; public decimal Total { get; set; } }
```

## Passo 1: um número

Trinta chamadas, e guardamos o **p95**: o tempo que 95% delas conseguem bater.

```bash
medir() {
  curl -s "localhost:5000/$1?[1-5]" -o /dev/null                            # aquecer
  for i in $(seq 30); do curl -s -o /dev/null -w '%{time_total}\n' localhost:5000/$1; done |
    sort -n | awk -v n="$2" '{t[NR]=$1*1000} END {printf "%-28s metade em %6.1f ms   p95 %6.1f ms\n", n, t[15], t[29]}'
}
medir v1 "como está"
curl -s -X POST localhost:5000/indice
medir v1 "com índice"
medir v2 "com índice, uma consulta"
```

```text saída
como está                    metade em   71.9 ms   p95   78.6 ms
com índice                   metade em   12.2 ms   p95   16.8 ms
com índice, uma consulta     metade em    1.5 ms   p95    1.8 ms
```

Leia de cima para baixo. Cada passo mudou **uma coisa**.

## Passo 2: abrir o tempo

Como saber que era o banco? O [rastro](/conceitos/rastreamento-com-opentelemetry-no-dotnet) de um pedido mostraria **41 consultas** em fila: uma para a lista, e quarenta para os totais. O nome disso é **N+1**, e é o problema mais comum em APIs com banco.

Dois consertos, para dois defeitos:

| Defeito | Conserto |
| --- | --- |
| Cada consulta lia a tabela inteira | O índice em `pedido_id` |
| Eram 41 idas e voltas | Uma consulta só |

Aqui, o banco está na mesma máquina, e cada ida é quase grátis. Na nuvem, com um milissegundo de rede em cada uma, as quarenta viagens **doem** bem mais.

## Onde o tempo costuma estar

Nesta ordem, na maioria das APIs:

- Consultas demais, ou sem índice.
- Chamadas a outros serviços, **uma depois da outra**, quando podiam ir juntas.
- Dados demais na resposta: trinta campos, e a tela usa quatro.
- Threads presas, esperando código que não é assíncrono.
- Conta pesada no processador: imagem, senha, PDF.

Repare que "trocar `foreach` por `for`" não está na lista.

## Por que não a média

Nove pedidos em 10 ms e um em 2 segundos dão média de 209 ms. Ninguém viveu esses 209. Uma pessoa esperou **dois segundos**, e é ela que reclama. Use o **p95** e o **p99**.

> [!nao] Pare na hora certa
>
> Decida a meta **antes**: "a lista em menos de 200 ms no p95". Chegou? Pare. Sempre há mais um pouco para raspar, e cada raspagem deixa o código mais difícil de ler.

> [!atencao] Meça com o banco cheio
>
> Com cem linhas, tudo é rápido, até sem índice. O problema aparece com cem mil, e costuma aparecer em produção. Encha o banco de testes com um volume parecido com o real.
