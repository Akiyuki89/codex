> [!definicao]
>
> Um arquivo `.proto` declara a versão da linguagem, o **pacote**, os **serviços** (o que se pode chamar) e as **mensagens** (o que se envia).

> [!analogia] A planta da casa
>
> A planta não é a casa, mas eletricista e encanador trabalham pela **mesma** folha. Mudou a parede? Muda na planta primeiro.

## Um arquivo completo

```proto loja/v1/pedidos.proto
syntax = "proto3";

package loja.v1;

import "google/protobuf/timestamp.proto";

service PedidoService {
  // Devolve NOT_FOUND se o pedido não existir.
  rpc BuscarPedido(BuscarPedidoRequest) returns (BuscarPedidoResponse);
  rpc CriarPedido(CriarPedidoRequest) returns (CriarPedidoResponse);
}

message BuscarPedidoRequest { string pedido_id = 1; }
message BuscarPedidoResponse { Pedido pedido = 1; }

message CriarPedidoRequest {
  string cliente_id = 1;
  repeated Item itens = 2;
  string chave_idempotencia = 3;
}
message CriarPedidoResponse { Pedido pedido = 1; }

message Pedido {
  string id = 1;
  StatusPedido status = 2;
  int64 total_centavos = 3;
  google.protobuf.Timestamp criado_em = 4;
}

message Item { string sku = 1; int32 quantidade = 2; }

enum StatusPedido {
  STATUS_PEDIDO_UNSPECIFIED = 0;
  STATUS_PEDIDO_CRIADO = 1;
  STATUS_PEDIDO_PAGO = 2;
}
```

## Linha a linha

| Parte | Para quê |
| --- | --- |
| `syntax` | A versão da linguagem. Precisa ser a primeira |
| `package` | Evita nomes repetidos e traz a [versão](/conceitos/versionar-servicos-grpc) |
| `import` | Usa tipos de outro arquivo |
| `option` | Ajustes para o gerador de cada linguagem, como `go_package` |

## Nomes

| O quê | Padrão | Exemplo |
| --- | --- | --- |
| Serviço e mensagem | PascalCase | `PedidoService` |
| Método | PascalCase, com verbo | `BuscarPedido` |
| Campo | snake_case | `total_centavos` |
| Valor de enum | Maiúsculas, com prefixo | `STATUS_PEDIDO_PAGO` |

No TypeScript, `total_centavos` vira `totalCentavos`.

> [!sim] Um pedido e uma resposta por método
>
> Mesmo quando parecem iguais. Assim, um método ganha um campo sem afetar os outros.
