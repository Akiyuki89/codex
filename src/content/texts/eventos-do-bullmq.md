> [!definicao]
>
> Um **evento** conta que algo mudou em um job. Você ouve no próprio `Worker` ou, de fora, com `QueueEvents`.

> [!analogia] A campainha e o alto-falante
>
> `worker.on` é a campainha daquela cozinha: só quem está nela ouve. `QueueEvents` é o alto-falante da rede: qualquer loja escuta o que acontece em **todas** as cozinhas.

## Do lado de fora

```ts
import { QueueEvents } from "bullmq";

const eventos = new QueueEvents("relatorios", { connection });

eventos.on("completed", ({ jobId, returnvalue }) => auditar(jobId, returnvalue));
eventos.on("failed", ({ jobId, failedReason }) => alertar(jobId, failedReason));
eventos.on("progress", ({ jobId, data }) => avisarTela(jobId, data));
eventos.on("stalled", ({ jobId }) => alertar(jobId, "worker sumiu"));
```

| | `worker.on` | `QueueEvents` |
| --- | --- | --- |
| Enxerga | Só os jobs deste worker | A fila inteira |
| Recebe | O objeto `job` | O `jobId` |
| Se a conexão cai | — | Continua de onde parou |

## Esperar o resultado

```ts
const job = await relatorios.add("gerar", { relatorioId: "r_91" });
const resultado = await job.waitUntilFinished(eventos, 10_000); // desiste após 10 s
```

> [!atencao] Esperar desfaz a vantagem da fila
>
> Use em testes e scripts. Em uma rota HTTP, você volta a prender o usuário.

> [!nao] Regra de negócio no evento
>
> "Quando concluir, cobrar o cliente" em um ouvinte pode se perder em um deploy, ou rodar em **cada** instância que escuta. Crie outro job.
