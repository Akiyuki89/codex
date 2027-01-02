> [!definicao]
>
> Uma **loja** junta os três problemas que mais tiram o sono: vender **mais do que tem**, cobrar **duas vezes** e acreditar em um pagamento que **não houve**. Este projeto resolve os três, com um banco e poucas linhas bem pensadas.

> [!analogia] O último par de sapatos
>
> Duas pessoas pegam o último par na mesma hora. Quem decide não é o vendedor, que pode ter visto errado: é a **mão que tirou da prateleira**. Só uma tirou. E o sapato fica **atrás do balcão**, com o nome da pessoa, até ela passar no caixa. Não passou? Volta.

```animacao
ultimo-par-cs
```

## Os estados de um pedido

**A vida do pedido**

```fluxo
Reservado -> Pago -> Enviado
```

**Ou então**

```fluxo
Reservado -> Trinta minutos sem pagar -> Vencido, e o item volta
```

## O coração

```csharp Program.cs
using Npgsql;

var builder = WebApplication.CreateBuilder(args);
builder.Logging.SetMinimumLevel(LogLevel.Warning);
builder.Services.AddNpgsqlDataSource(builder.Configuration.GetConnectionString("Lavanderia")!);
var app = builder.Build();
var partida = app.Services.GetRequiredService<NpgsqlDataSource>();
await using (var c = partida.CreateCommand("""
    create table produtos (id int primary key, nome text, preco numeric(10,2), estoque int not null check (estoque >= 0));
    create table pedidos (id serial primary key, chave text unique not null, produto_id int, preco numeric(10,2), estado text not null, criado timestamptz default now());
    create table avisos (id text primary key);
    insert into produtos values (1, 'sabão da Rute', 24.90, 5);
    """)) await c.ExecuteNonQueryAsync();

app.MapPost("/comprar/{produto:int}", async (int produto, [Microsoft.AspNetCore.Mvc.FromHeader(Name = "Idempotency-Key")] string chave, NpgsqlDataSource banco) =>
{
    await using var c = await banco.OpenConnectionAsync();
    await using var t = await c.BeginTransactionAsync();

    await using var novo = Comando(c, "insert into pedidos (chave, estado) values ($1, 'abrindo') on conflict do nothing returning id", chave);
    if (await novo.ExecuteScalarAsync() is not int id)
        return Results.Ok(new { pedido = await Comando(c, "select id from pedidos where chave = $1", chave).ExecuteScalarAsync(), repetido = true });

    await using var tirar = Comando(c, "update produtos set estoque = estoque - 1 where id = $1 and estoque > 0 returning preco", produto);
    if (await tirar.ExecuteScalarAsync() is not decimal preco)
        return Results.Conflict(new { erro = "acabou" });                     // sem Commit: nada fica gravado

    await Comando(c, "update pedidos set estado = 'reservado', produto_id = $2, preco = $3 where id = $1", id, produto, preco).ExecuteNonQueryAsync();
    await t.CommitAsync();
    return Results.Created($"/pedidos/{id}", new { pedido = id, preco });
});

app.MapPost("/avisos/pagamento", async (Aviso aviso, NpgsqlDataSource banco) =>   // na vida real, confira a assinatura ANTES
{
    await using var c = await banco.OpenConnectionAsync();
    await using var t = await c.BeginTransactionAsync();
    if (await Comando(c, "insert into avisos values ($1) on conflict do nothing", aviso.Id).ExecuteNonQueryAsync() == 0)
        return Results.Ok("já conhecia");
    var mudou = await Comando(c, "update pedidos set estado = 'pago' where id = $1 and estado = 'reservado' and preco = $2", aviso.Pedido, aviso.Valor).ExecuteNonQueryAsync();
    await t.CommitAsync();
    return Results.Ok(mudou == 1 ? "pago" : "não bate: alguém precisa olhar");
});

app.MapGet("/resumo", async (NpgsqlDataSource banco) => await banco.CreateCommand(
    "select 'estoque ' || (select estoque from produtos) || ', ' || (select string_agg(estado || ' ' || n, ', ') from (select estado, count(*) n from pedidos group by 1 order by 1) x)").ExecuteScalarAsync());
app.Run();

static NpgsqlCommand Comando(NpgsqlConnection c, string sql, params object[] valores)
{
    var comando = new NpgsqlCommand(sql, c);
    foreach (var v in valores) comando.Parameters.AddWithValue(v);
    return comando;
}
record Aviso(string Id, int Pedido, decimal Valor);
```

## Cinco itens, trinta pessoas

```bash
comprar() { curl -s -o /dev/null -w '%{http_code}\n' -X POST localhost:5000/comprar/1 -H "Idempotency-Key: $1"; }
export -f comprar
echo "30 pessoas ao mesmo tempo:"; seq 30 | xargs -P 30 -I{} bash -c 'comprar pessoa-{}' | sort | uniq -c
curl -s localhost:5000/resumo; echo
VENCEU=$(for i in $(seq 30); do [ "$(comprar pessoa-$i)" = 200 ] && echo $i && break; done)
echo "a mesma pessoa clica de novo:"; curl -s -X POST localhost:5000/comprar/1 -H "Idempotency-Key: pessoa-$VENCEU" | sed -E 's/[0-9]+/N/'; echo
```

```text saída
30 pessoas ao mesmo tempo:
      5 201
     25 409
estoque 0, reservado 5
a mesma pessoa clica de novo:
{"pedido":N,"repetido":true}
```

Cinco conseguiram, e vinte e cinco ouviram "acabou". Nenhum item a mais. E o segundo clique devolveu o **mesmo** pedido, sem reservar outro.

## Por que funciona

| Problema | Quem resolve |
| --- | --- |
| Vender a mais | `where estoque > 0` no próprio `update` |
| E se alguém errar o código? | O `check (estoque >= 0)` no banco |
| Dois cliques | A `chave` única |
| Aviso de pagamento repetido | A tabela `avisos` |
| Valor adulterado | `and preco = $2`: o preço é o do **pedido** |

O preço é **copiado** para o pedido. Se o sabão subir amanhã, a compra de hoje não muda.

## Quem diz que pagou

Nunca a tela do cliente. O navegador dele pode fechar, ou mentir. Quem diz é a empresa de pagamento, por um [webhook](/conceitos/webhooks-enviar-e-receber-com-seguranca-em-csharp) **assinado**. Confira a assinatura antes de ler o conteúdo.

E nunca receba o número do cartão no seu servidor. Use a página ou o campo da empresa de pagamento: você guarda só um código.

## Devolver o que não foi pago

```sql a cada minuto, em uma transação
with vencidos as (
  update pedidos set estado = 'vencido'
  where estado = 'reservado' and criado < now() - interval '30 minutes'
  returning produto_id)
update produtos p set estoque = estoque + v.n
from (select produto_id, count(*) n from vencidos group by 1) v where p.id = v.produto_id;
```

Um [BackgroundService](/conceitos/backgroundservice-e-tarefas-hospedadas-no-dotnet) roda isso. O pagamento chegou **depois** de vencer? O `where estado = 'reservado'` não acha, e a resposta manda alguém olhar: devolver o dinheiro ou arranjar outro item.

## Agora é com você

- Carrinho com vários produtos. Trave os produtos **sempre na mesma ordem**, para não haver espera cruzada.
- Uma tela de acompanhamento, com os estados.
- E-mail de confirmação, com [outbox](/conceitos/outbox-em-csharp).
- Cupom com número limitado de usos. É o mesmo problema do estoque.

> [!nao] Ambiente de teste
>
> As empresas de pagamento oferecem um, com cartões de mentira. Comece por ele, e guarde as chaves dos dois ambientes em lugares **diferentes**.

> [!atencao] Dinheiro em decimal
>
> Nunca `double`. E some no banco ou no servidor, e jamais na tela.
