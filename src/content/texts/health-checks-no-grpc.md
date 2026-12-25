> [!definicao]
>
> O gRPC define um serviço padrão, o **`grpc.health.v1.Health`**, para perguntar "você está pronto?".

> [!analogia] A placa da loja
>
> **Aberto** ou **Fechado para almoço**. O cliente nem precisa entrar para saber. E a placa é igual em todas as lojas da rua.

## No servidor

```bash
npm install grpc-health-check
```

```ts
import { HealthImplementation } from "grpc-health-check";

const saude = new HealthImplementation({ "": "NOT_SERVING", "loja.v1.PedidoService": "NOT_SERVING" });
saude.addToServer(servidor);

await conectarAoBanco();
saude.setStatus("", "SERVING");
saude.setStatus("loja.v1.PedidoService", "SERVING");
```

O nome vazio (`""`) é o servidor inteiro. Um nome não cadastrado responde `NOT_FOUND`.

## No Kubernetes

```yaml
readinessProbe:
  grpc: { port: 50051, service: "loja.v1.PedidoService" }
  periodSeconds: 5
livenessProbe:
  grpc: { port: 50051 }
  periodSeconds: 10
```

| Probe | Pergunta | Se falha |
| --- | --- | --- |
| **Readiness** | Pode receber chamadas? | Sai do balanceamento |
| **Liveness** | Está travado? | É **reiniciado** |

> [!nao] Liveness que testa o banco
>
> O banco cai por um minuto, e o Kubernetes reinicia **todos** os seus pods. Agora você tem dois problemas.

> [!atencao] A probe do Kubernetes não fala TLS
>
> Se a porta usa TLS, ofereça o health check em outra porta, só interna, ou use uma probe do tipo `exec`.
