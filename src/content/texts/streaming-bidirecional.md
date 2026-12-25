> [!definicao]
>
> No streaming **bidirecional**, há dois fluxos independentes na mesma chamada: um de ida e um de volta.

> [!analogia] Dois canos lado a lado
>
> Um leva água para lá, e o outro traz para cá. Um pode estar cheio com o outro vazio. E fechar um **não fecha** o outro.

## O código

```ts servidor.ts
function Conversar(chamada) {
  chamada.on("data", (mensagem) => chamada.write({ texto: `eco ${mensagem.texto}` }));
  chamada.on("end", () => chamada.end());    // o cliente terminou de enviar
  chamada.on("error", (erro) => logger.warn(erro)); // caiu ou cancelou
}
```

```ts cliente.ts
const chamada = cliente.Conversar();
chamada.on("data", (m) => console.log(m.texto));
chamada.on("error", (erro) => agendarReconexao(erro));

chamada.write({ texto: "oi" });
chamada.end(); // "não envio mais", mas ainda recebo
```

## Ligar a resposta ao pedido

As mensagens dos dois sentidos não vêm aos pares. Se você precisa saber **a que** cada uma responde, ponha um id:

```proto
message Mensagem { string id = 1; string em_resposta_a = 2; string texto = 3; }
```

## O que pensar antes

| Pergunta | Por quê |
| --- | --- |
| E se cair? | A sessão recomeça. Guarde até onde foi |
| E se um lado ficar mudo? | Use [keepalive](/conceitos/balanceamento-no-grpc) e um tempo máximo |
| E se o token vencer? | Encerre com `UNAUTHENTICATED` |
| Quantas por servidor? | Cada uma ocupa memória o tempo todo |

## gRPC ou WebSocket?

| gRPC | WebSocket |
| --- | --- |
| Entre servidores ou app nativo | Navegador |
| Mensagens com contrato | Formato livre |

O navegador **não consegue** fazer streaming bidirecional de gRPC.
