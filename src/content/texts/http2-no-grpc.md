> [!definicao]
>
> O gRPC viaja sobre **HTTP/2**, que permite **várias chamadas simultâneas** na mesma conexão. Isso se chama *multiplexing*.

> [!analogia] A estrada com várias faixas
>
> No HTTP/1.1, é uma faixa: o caminhão lento segura todos. No HTTP/2, a mesma estrada tem **muitas faixas**, e cada chamada anda na sua.

## O que ele traz

```animacao
muitas-chamadas-um-canal
```

| Recurso | Ganho |
| --- | --- |
| Multiplexing | Muitas chamadas em uma conexão |
| Cabeçalhos comprimidos | Repetir o token custa pouco |
| Streams nos dois sentidos | [Streaming](/conceitos/streaming-bidirecional) |
| Trailers | O status vem **depois** dos dados |

## Uma chamada por dentro

```text
→ HEADERS   :path /loja.v1.PedidoService/BuscarPedido
→ DATA      (a mensagem em Protobuf)
← HEADERS   :status 200
← DATA      (a resposta)
← TRAILERS  grpc-status: 0
```

> [!atencao] HTTP 200 com erro dentro
>
> O status HTTP é 200 mesmo quando a chamada falha. O resultado real está em `grpc-status`. Um painel que só olha HTTP mostra **tudo verde**.

## Um cliente, e não um por chamada

> [!nao] Criar o cliente dentro da função
>
> Cada um abre conexão e negocia TLS de novo.

```ts
// uma vez, ao iniciar
const cliente = new PedidoService("pedidos:50051", credenciais);

export const buscar = (id: string) => chamar(cliente, id); // sempre o mesmo
```

> [!atencao] O lado ruim
>
> Uma conexão só vai para **um** servidor. É por isso que o [balanceamento](/conceitos/balanceamento-no-grpc) no gRPC exige cuidado.
