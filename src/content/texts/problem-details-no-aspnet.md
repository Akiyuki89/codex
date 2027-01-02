> [!definicao]
>
> **Problem Details** é o formato padrão da internet para erros de API, descrito na **RFC 9457**. Em vez de cada endereço inventar o seu, todos respondem com os mesmos campos, e quem usa a API trata erro **em um lugar só**.

> [!analogia] O formulário de ocorrência
>
> Cada funcionário anotava o problema do seu jeito: um bilhete, um recado no espelho, um áudio. A Rute criou um **formulário único**: o que houve, qual a gravidade, em qual pedido, o que fazer. Agora qualquer pessoa da equipe lê qualquer ocorrência.

```animacao
formulario-de-ocorrencia-cs
```

## Os campos

| Campo | Responde | Exemplo |
| --- | --- | --- |
| `type` | Que tipo de problema é, em um endereço fixo | `https://lavanderia.exemplo/erros/ja-entregue` |
| `title` | Resumo, igual para todo erro do tipo | Pedido já entregue |
| `status` | O número do HTTP | 409 |
| `detail` | O que houve **desta vez** | O pedido 7 foi entregue em 10/01 |
| `instance` | Onde aconteceu | `/pedidos/7/cancelamento` |
| Extras | O que mais ajudar | `codigo`, `traceId`, `errors` |

O `Content-Type` da resposta também muda, para `application/problem+json`.

## Ligar para tudo

```csharp Program.cs
var builder = WebApplication.CreateBuilder(args);

builder.Services.AddProblemDetails(o => o.CustomizeProblemDetails = c =>
{
    c.ProblemDetails.Instance = c.HttpContext.Request.Path;
    c.ProblemDetails.Extensions["pedido"] = "p-001";   // um número para o suporte
});

var app = builder.Build();
app.UseStatusCodePages();   // 404 e 405 vazios ganham corpo

app.MapPost("/pedidos/{id:int}/cancelamento", (int id) => TypedResults.Problem(
    type: "https://lavanderia.exemplo/erros/ja-entregue",
    title: "Pedido já entregue",
    detail: $"O pedido {id} foi entregue em 10/01 e não pode ser cancelado.",
    statusCode: 409,
    extensions: new Dictionary<string, object?> { ["codigo"] = "PED-09" }));

app.Run();
```

```bash
curl -s -X POST localhost:5000/pedidos/7/cancelamento | python3 -m json.tool --no-ensure-ascii | grep -v traceId
echo; curl -s localhost:5000/endereco-que-nao-existe | python3 -m json.tool | grep -v traceId
```

```text saída
{
    "type": "https://lavanderia.exemplo/erros/ja-entregue",
    "title": "Pedido já entregue",
    "status": 409,
    "detail": "O pedido 7 foi entregue em 10/01 e não pode ser cancelado.",
    "instance": "/pedidos/7/cancelamento",
    "codigo": "PED-09",
    "pedido": "p-001"
}

{
    "type": "https://tools.ietf.org/html/rfc9110#section-15.5.5",
    "title": "Not Found",
    "status": 404,
    "instance": "/endereco-que-nao-existe",
    "pedido": "p-001"
}
```

O segundo erro ninguém escreveu. Foi o ASP.NET que preencheu o formulário para um endereço inexistente.

## Quem usa a API agradece

Do lado do cliente, um tratamento serve para todos os endereços:

```js trecho
const resposta = await fetch('/pedidos/7/cancelamento', { method: 'POST' })

if (!resposta.ok) {
  const erro = await resposta.json()
  if (erro.codigo === 'PED-09') mostrarPedidoEntregue()
  else mostrarAviso(erro.title, erro.detail)
}
```

Repare que o programa decide pelo **código**, e não pela frase. Frases mudam, ganham tradução e correção de português. O código é o combinado.

## O que nunca vai no detail

- Mensagem crua da exceção, que pode trazer nome de tabela ou caminho de pasta.
- Trecho de SQL.
- Dado de outra pessoa.

Escreva o `detail` para quem vai **ler na tela**. O resto fica no log, com o mesmo número.

> [!nao] Erro com status 200
>
> Um Problem Details com status 200 é uma contradição. O `status` de dentro do corpo precisa ser igual ao da resposta. Com `TypedResults.Problem` eles saem iguais.

> [!atencao] O type pode ser uma página
>
> Se o endereço do `type` abrir uma página explicando o erro e como resolver, o suporte recebe menos chamados. Se não houver página, tudo bem: ele continua servindo como nome único.
