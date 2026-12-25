> [!definicao]
>
> O **BullMQ** é o sucessor do Bull, escrito em TypeScript. Ele separa cada papel em uma classe.

> [!analogia] Cada um com a sua ferramenta
>
> O garçom ficou com o bloquinho (`Queue`), o cozinheiro com o fogão (`Worker`), o gerente com o rádio (`QueueEvents`), e o chef de banquetes com o roteiro (`FlowProducer`).

## As classes

| Classe | Papel | Onde roda |
| --- | --- | --- |
| `Queue` | Adiciona e consulta jobs | Na API |
| `Worker` | Executa os jobs | No processo de workers |
| `QueueEvents` | Ouve o que acontece na fila | Auditoria, telemetria |
| `FlowProducer` | Cria jobs que dependem de outros | Onde o fluxo começa |

> [!atencao] E o QueueScheduler?
>
> Muitos tutoriais ainda mostram essa classe. Ela deixou de ser necessária no **BullMQ 2** e não existe mais. O `Worker` já cuida de atrasos, tentativas e travamentos.

## Um exemplo inteiro

```bash
npm install bullmq ioredis
```

```ts fila.ts
import { Queue } from "bullmq";

export const connection = { host: "localhost", port: 6379 };
export const relatorios = new Queue("relatorios", { connection });
```

```ts api.ts
await relatorios.add("gerar", { relatorioId: "r_91" }, { jobId: "relatorio-91" });
```

```ts worker.ts
import { Worker } from "bullmq";

const worker = new Worker(
  "relatorios",
  async (job) => {
    const url = await gerarPdf(job.data.relatorioId);
    return { url };
  },
  { connection, concurrency: 4 },
);

worker.on("completed", (job, resultado) => console.log(job.id, resultado.url));
worker.on("failed", (job, erro) => console.error(job?.id, erro.message));
worker.on("error", (erro) => console.error("problema na conexão", erro));
```

> [!sim] Sempre escute "error"
>
> Sem esse ouvinte, um problema de conexão pode derrubar o processo.
