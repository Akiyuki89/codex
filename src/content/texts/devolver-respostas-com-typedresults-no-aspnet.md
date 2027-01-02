> [!definicao]
>
> **TypedResults** é uma coleção de respostas prontas: `Ok`, `Created`, `NotFound`, `NoContent`. Cada uma leva o **status certo**, e o tipo dela diz ao compilador e à documentação o que pode sair dali.

> [!analogia] Carimbos na gaveta
>
> A Rute não escreve "seu pedido está pronto" à mão toda vez. Ela tem **carimbos**: "pronto", "não encontrado", "já entregue". E colou na parede a lista dos carimbos que cada balcão pode usar. Quem trabalha no balcão de entregas sabe, sem perguntar, que ali só saem dois: "entregue" e "não encontrado".

```animacao
carimbos-na-gaveta-cs
```

## Três jeitos de responder

```csharp trecho
app.MapGet("/a", () => new Pedido(7));                  // 200 com JSON
app.MapGet("/b", () => Results.Ok(new Pedido(7)));      // 200, tipo escondido
app.MapGet("/c", () => TypedResults.Ok(new Pedido(7))); // 200, tipo à vista
```

Os três mandam o mesmo para o cliente. A diferença é para quem lê o código, para os testes e para a documentação automática.

## Dizer tudo o que pode sair

Quando há mais de uma resposta, liste os tipos com `Results<…>`:

```csharp Program.cs
using Microsoft.AspNetCore.Http.HttpResults;

var app = WebApplication.Create(args);
var pedidos = new List<Pedido> { new(7, "pronto"), new(8, "lavando") };

app.MapPost("/pedidos/{id:int}/entrega", Entregar);
app.Run();

Results<Ok<Pedido>, NotFound, ProblemHttpResult> Entregar(int id)
{
    var i = pedidos.FindIndex(p => p.Id == id);
    if (i < 0) return TypedResults.NotFound();

    if (pedidos[i].Situacao != "pronto")
        return TypedResults.Problem($"O pedido {id} ainda está {pedidos[i].Situacao}.", statusCode: 409);

    pedidos[i] = pedidos[i] with { Situacao = "entregue" };
    return TypedResults.Ok(pedidos[i]);
}

record Pedido(int Id, string Situacao);
```

```bash
for id in 7 8 99; do
  curl -s -X POST -w " [%{http_code}]\n" localhost:5000/pedidos/$id/entrega
done
```

```text saída
{"id":7,"situacao":"entregue"} [200]
{"type":"https://tools.ietf.org/html/rfc9110#section-15.5.10","title":"Conflict","status":409,"detail":"O pedido 8 ainda está lavando."} [409]
 [404]
```

Se alguém tentar devolver um `BadRequest` ali, o programa **não compila**: esse carimbo não está na lista da parede.

## Os mais usados

| Método | Status | Quando |
| --- | --- | --- |
| `Ok(dado)` | 200 | Achou e devolve |
| `Created(onde, dado)` | 201 | Criou; diz onde mora |
| `Accepted(onde)` | 202 | Aceitou, vai fazer depois |
| `NoContent()` | 204 | Fez, sem nada a mostrar |
| `BadRequest(...)` | 400 | O pedido veio errado |
| `ValidationProblem(erros)` | 400 | Lista os campos errados |
| `Unauthorized()` | 401 | Não sei quem é você |
| `Forbid()` | 403 | Sei quem é, e não pode |
| `NotFound()` | 404 | Não existe |
| `Conflict(...)` | 409 | Choca com o estado atual |
| `Problem(...)` | Você escolhe | Erro no formato padrão |
| `File(...)` | 200 | Um arquivo |
| `Stream(...)` | 200 | Dados aos poucos |

## 400, 409 ou 422?

- **400**: o pedido está mal escrito. Faltou campo, letra no lugar de número.
- **409**: está bem escrito, e choca com a situação. Entregar o que ainda está lavando.
- **422**: bem escrito e impossível pela regra. Muitas equipes usam 400 ou 409 no lugar.

O importante é **escolher e manter** em toda a API.

> [!nao] 200 com erro dentro
>
> Devolver `200 {"erro": "não encontrado"}` obriga cada cliente a abrir o corpo para saber se deu certo. Ferramentas de monitoramento contam como sucesso, e ninguém percebe a falha. Use o status.

> [!atencao] Teste sem servidor
>
> `Entregar(99)` é um método comum: dá para chamá-lo em um teste e verificar que o resultado é `NotFound`, sem abrir porta nenhuma. Essa é a maior vantagem prática do `TypedResults`.
