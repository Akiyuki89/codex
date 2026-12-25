> [!definicao]
>
> As mensagens são binárias, então o `curl` não ajuda. O **grpcurl** faz o papel dele: você escreve JSON, e ele traduz.

> [!analogia] O intérprete
>
> Você não fala a língua do servidor. O grpcurl fala as duas. E a **reflection** é o servidor entregar a ele o dicionário na entrada.

## Ligar a reflection

```ts
import { ReflectionService } from "@grpc/reflection";

if (process.env.NODE_ENV !== "production") new ReflectionService(definicao).addToServer(servidor);
```

## grpcurl

```bash
grpcurl -plaintext localhost:50051 list
grpcurl -plaintext localhost:50051 describe loja.v1.PedidoService

grpcurl -plaintext -d '{"id": "42"}' localhost:50051 loja.v1.PedidoService/BuscarPedido

# com token e prazo
grpcurl -H "authorization: Bearer $TOKEN" -max-time 2 -d '{"id": "42"}' \
  api.interna:443 loja.v1.PedidoService/BuscarPedido

# sem reflection, com o arquivo
grpcurl -plaintext -import-path proto -proto loja.proto -d '{"id": "42"}' \
  localhost:50051 loja.v1.PedidoService/BuscarPedido
```

Prefere janelas? Postman, Insomnia e Kreya também falam gRPC. O `evans` é um terminal interativo.

## Ver por dentro

```bash
GRPC_VERBOSITY=DEBUG GRPC_TRACE=channel,subchannel,retrying_call node servidor.js
```

## O erro e a causa provável

| Você vê | Confira |
| --- | --- |
| `UNAVAILABLE` logo de cara | Endereço, porta, e se um lado usa TLS e o outro não |
| `UNIMPLEMENTED` | Nome do pacote ou do método diferente nos dois lados |
| `UNKNOWN: Unknown error` | Uma exceção sem tratamento no servidor |
| `DEADLINE_EXCEEDED`, e o servidor reiniciou | Um método `async` sem `try/catch` |
| `INTERNAL` com `RST_STREAM` | Um proxy no caminho sem suporte a HTTP/2 |
| Campo sempre vazio | Nome errado no objeto, ou `.proto` desatualizado |
| Funciona local, e não no cluster | [Balanceamento](/conceitos/balanceamento-no-grpc) ou DNS |
