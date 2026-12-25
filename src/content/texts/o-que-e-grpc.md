> [!definicao]
>
> **gRPC** é um jeito de um serviço chamar **funções de outro serviço** pela rede. RPC quer dizer *Remote Procedure Call*, chamada de procedimento remoto.

> [!analogia] O ramal interno
>
> Dentro da empresa, você disca o ramal do estoque e pede "consulta item 42". Os dois têm a **mesma lista** de pedidos possíveis e a mesma forma de responder. É mais rápido do que mandar uma carta formal, que é o que você faria com alguém **de fora**.

## Como funciona

```animacao
contrato-gera-os-dois-lados
```

```proto pedidos.proto
syntax = "proto3";
package loja.v1;

service PedidoService {
  rpc BuscarPedido(BuscarPedidoRequest) returns (Pedido);
}

message BuscarPedidoRequest { string id = 1; }
message Pedido { string id = 1; int64 total_centavos = 2; }
```

No cliente, parece uma função comum:

```ts
cliente.buscarPedido({ id: "42" }, (erro, pedido) => {
  if (erro) return console.error(erro.code, erro.details);
  console.log(pedido.totalCentavos);
});
```

## As peças

| Peça | O que é |
| --- | --- |
| `.proto` | O contrato: serviços, métodos e mensagens |
| **Stub** | O objeto do cliente, com os métodos prontos |
| **Servidor** | Quem implementa os métodos |
| **Canal** | A conexão, usada por muitas chamadas |
| **Metadata** | Os "cabeçalhos" da chamada |

> [!nao] Esquecer que há uma rede
>
> Parece uma função local, mas pode demorar, falhar ou **executar e perder a resposta**. Toda chamada precisa de [prazo](/conceitos/deadlines-no-grpc).
