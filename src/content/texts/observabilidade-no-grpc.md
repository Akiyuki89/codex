> [!definicao]
>
> Observar gRPC é responder, por **método** e por **código**: quantas chamadas, quantas erraram e em quanto tempo.

> [!analogia] O painel do elevador
>
> Dizer "o prédio teve 900 viagens" ajuda pouco. "O elevador 2 **para no 7º andar** e demora o triplo" aponta onde consertar.

## As métricas

```ts
import { Counter, Histogram } from "prom-client";

const total = new Counter({
  name: "rpc_server_requests_total", help: "Chamadas", labelNames: ["metodo", "codigo"],
});
const duracao = new Histogram({
  name: "rpc_server_duration_seconds", help: "Duração", labelNames: ["metodo"],
  buckets: [0.005, 0.01, 0.025, 0.05, 0.1, 0.25, 0.5, 1, 2.5],
});
```

Preencha as duas em um [interceptor](/conceitos/interceptors-no-grpc). O Prometheus usa **segundos**, e não milissegundos.

| Conta como falha do serviço | É resposta normal |
| --- | --- |
| `INTERNAL`, `UNKNOWN` | `NOT_FOUND` |
| `UNAVAILABLE`, `DEADLINE_EXCEEDED` | `INVALID_ARGUMENT` |
| `DATA_LOSS` | `UNAUTHENTICATED`, `PERMISSION_DENIED` |

Um salto nas da direita também merece um olhar: pode ser um cliente com bug.

> [!nao] O id do pedido como label
>
> Cada valor cria uma série nova, e o Prometheus fica sem memória. Id vai no **log**.

## Tracing

```bash
npm install @opentelemetry/sdk-node @opentelemetry/instrumentation-grpc
```

A instrumentação cria um span por chamada e envia o contexto na metadata. Em um stream longo, crie spans por **etapa**.

## No log

```json
{ "metodo": "/loja.v1.PedidoService/CriarPedido", "codigo": "ABORTED", "duracaoMs": 41, "requestId": "r-9", "tenantId": "t-3" }
```

> [!nao] Registrar a mensagem inteira
>
> Ela pode ter CPF, endereço e token. Escolha os campos.
