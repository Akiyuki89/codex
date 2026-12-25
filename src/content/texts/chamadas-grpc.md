> [!definicao]
>
> O contrato diz quantas mensagens cada lado envia. A palavra **`stream`** marca o lado que envia **várias**.

> [!analogia] Quatro jeitos de conversar
>
> **Unary** é perguntar as horas. **Server streaming** é assinar um jornal. **Client streaming** é ditar uma lista e ouvir "anotei tudo". **Bidirecional** é um telefonema.

## No contrato

```animacao
quatro-formas-de-chamar
```

```proto
service PedidoService {
  rpc BuscarPedido(BuscarPedidoRequest) returns (Pedido);                   // unary
  rpc AcompanharPedido(BuscarPedidoRequest) returns (stream EventoPedido);  // server
  rpc EnviarItens(stream Item) returns (Resumo);                            // client
  rpc Conversar(stream Mensagem) returns (stream Mensagem);                 // bidirecional
}
```

## Qual escolher

| Preciso de | Use |
| --- | --- |
| Buscar ou gravar algo | **Unary** |
| Acompanhar mudanças, lista enorme | [Server streaming](/conceitos/server-streaming) |
| Enviar um arquivo ou milhares de registros | [Client streaming](/conceitos/client-streaming) |
| Conversa contínua nos dois sentidos | [Bidirecional](/conceitos/streaming-bidirecional) |

> [!sim] Na dúvida, unary
>
> É mais fácil de repetir, balancear, medir e testar. Streaming traz conexão longa, reconexão e controle de ritmo.
