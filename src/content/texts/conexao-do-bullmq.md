> [!definicao]
>
> O BullMQ usa o **ioredis** por padrão. Você passa as opções em `connection`, ou entrega um cliente pronto.

> [!analogia] Balcão e cozinha têm paciências diferentes
>
> Se o sistema cai, o garçom avisa **logo** o cliente. Já o cozinheiro fica na cozinha e **espera** voltar. Não faz sentido ele ir embora.

## Producer e worker pedem ajustes opostos

```ts producer.ts
import { Queue } from "bullmq";
import { Redis } from "ioredis";

// API: se o Redis caiu, dá erro na hora
const redisApi = new Redis(process.env.REDIS_URL!, {
  enableOfflineQueue: false,
  maxRetriesPerRequest: 1,
});

export const emails = new Queue("emails", { connection: redisApi });
export const relatorios = new Queue("relatorios", { connection: redisApi });
```

```ts worker.ts
import { Worker } from "bullmq";
import { Redis } from "ioredis";

// Worker: espera o Redis voltar, pelo tempo que for
const redisWorker = new Redis(process.env.REDIS_URL!, { maxRetriesPerRequest: null });

new Worker("emails", enviar, { connection: redisWorker });
```

## Quantas conexões?

| Classe | Pode dividir? |
| --- | --- |
| `Queue` e `FlowProducer` | Sim, uma conexão serve para várias |
| `Worker` e `QueueEvents` | Abrem outra por dentro, porque um comando de espera ocupa a conexão |

Você **não precisa de pool**. O Redis atende um comando por vez, e uma conexão aguenta muitos `add`.

## Um Redis, vários ambientes

```ts
new Queue("emails", { connection, prefix: "homolog" });
```

> [!nao] keyPrefix do ioredis
>
> Essa opção quebra os scripts do BullMQ. Use sempre `prefix`, e o **mesmo** valor na fila e no worker.
