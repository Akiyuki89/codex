> [!definicao]
>
> **Minimal APIs** é o jeito direto de criar endpoints no ASP.NET Core: você liga **um verbo e um endereço a uma função**. Não há classes obrigatórias nem pastas combinadas. É o modelo recomendado para projetos novos.

> [!analogia] O quadro de ramais
>
> Ao lado do telefone da lavanderia há um quadro: "ver pedido, ramal 1; novo pedido, ramal 2; cancelar, ramal 3". Cada linha liga **um assunto a uma pessoa**. Quem telefona não sabe o que a pessoa faz por dentro. Só disca e é atendido.

```animacao
quadro-de-ramais-cs
```

## As cinco linhas do quadro

```csharp Program.cs
var app = WebApplication.Create(args);
var pedidos = new Dictionary<int, Pedido> { [1] = new("Célia", "recebido") };

app.MapGet("/pedidos", () => pedidos.Select(p => new { Id = p.Key, p.Value.Cliente, p.Value.Situacao }));

app.MapPost("/pedidos", (Pedido novo) =>
{
    var id = pedidos.Count == 0 ? 1 : pedidos.Keys.Max() + 1;
    pedidos[id] = novo;
    return Results.Created($"/pedidos/{id}", new { Id = id, novo.Cliente, novo.Situacao });
});

app.MapPut("/pedidos/{id:int}", (int id, Pedido todo) =>
{
    if (!pedidos.ContainsKey(id)) return Results.NotFound();
    pedidos[id] = todo;
    return Results.NoContent();
});

app.MapPatch("/pedidos/{id:int}/situacao", (int id, string nova) =>
{
    if (!pedidos.TryGetValue(id, out var atual)) return Results.NotFound();
    pedidos[id] = atual with { Situacao = nova };
    return Results.NoContent();
});

app.MapDelete("/pedidos/{id:int}", (int id) =>
    pedidos.Remove(id) ? Results.NoContent() : Results.NotFound());

app.Run();

record Pedido(string Cliente, string Situacao);
```

```bash
api=localhost:5000/pedidos
json="Content-Type: application/json"
ver() { curl -s -w "[%{http_code}]\n" "$@"; }

ver -X POST $api -H "$json" -d '{"cliente":"Jonas","situacao":"recebido"}'
ver -X PATCH "$api/2/situacao?nova=lavando"
ver -X PUT $api/1 -H "$json" -d '{"cliente":"Célia Prado","situacao":"pronto"}'
ver -X DELETE $api/99
ver $api
```

```text saída
{"id":2,"cliente":"Jonas","situacao":"recebido"}[201]
[204]
[204]
[404]
[{"id":1,"cliente":"Célia Prado","situacao":"pronto"},{"id":2,"cliente":"Jonas","situacao":"lavando"}][200]
```

## Qual verbo para qual intenção

| Verbo | Intenção | Repetir o mesmo pedido |
| --- | --- | --- |
| `GET` | Ler | Não muda nada |
| `POST` | Criar, ou fazer acontecer | Pode criar dois |
| `PUT` | Trocar por inteiro | Dá no mesmo |
| `PATCH` | Mudar uma parte | Depende do que se pede |
| `DELETE` | Remover | Da segunda vez já não existe |

A terceira coluna importa quando a internet falha e o celular tenta de novo. Um `PUT` repetido não faz mal. Um `POST` repetido pode cobrar duas vezes, e a cura está em [idempotência](/conceitos/idempotencia-no-aspnet).

## Função com nome

Quando o trabalho cresce, tire a lambda de dentro do `Map` e dê um nome a ela:

```csharp trecho
app.MapPost("/pedidos", CriarPedidoAsync);

static async Task<IResult> CriarPedidoAsync(NovoPedido novo, LavanderiaContext banco, CancellationToken cancelar)
{
    var pedido = new Pedido(novo.Cliente);
    banco.Add(pedido);
    await banco.SaveChangesAsync(cancelar);
    return Results.Created($"/pedidos/{pedido.Id}", pedido);
}
```

O `Program.cs` volta a ser um quadro de ramais. O `CancellationToken` chega sozinho: se a pessoa fechar o navegador, o trabalho no banco é interrompido.

> [!nao] Dicionário na memória
>
> O `Dictionary` deste exemplo quebra quando dois pedidos chegam juntos, e some ao reiniciar. Ele está aqui só para você ver os verbos. O lugar certo é o [banco de dados](/conceitos/o-que-e-um-orm-e-o-que-e-o-ef-core).

> [!atencao] Verbos no endereço
>
> Evite `/criarPedido` e `/apagarPedido?id=7`. O verbo já está no HTTP, e o endereço é o **nome da coisa**: `/pedidos/7`. Uma ação que não cabe nos cinco verbos vira um sub-endereço, como `POST /pedidos/7/entrega`.
