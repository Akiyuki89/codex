> [!definicao]
>
> O `@nestjs/bullmq` integra o BullMQ ao NestJS. A fila é **injetada**, e o worker vira uma **classe**.

> [!analogia] A cozinha planejada
>
> O BullMQ são os eletrodomésticos. O pacote é a marcenaria que encaixa tudo: as tomadas já estão no lugar certo.

## Instalar e configurar

```bash
npm install @nestjs/bullmq bullmq ioredis
```

```ts app.module.ts
import { BullModule } from "@nestjs/bullmq";
import { Module } from "@nestjs/common";

@Module({
  imports: [
    BullModule.forRoot({ connection: { host: "localhost", port: 6379 } }),
    BullModule.registerQueue({
      name: "emails",
      defaultJobOptions: { attempts: 3, backoff: { type: "exponential", delay: 1_000 } },
    }),
  ],
  providers: [CadastroService, EmailsProcessor],
})
export class AppModule {}
```

## Adicionar

```ts cadastro.service.ts
import { InjectQueue } from "@nestjs/bullmq";
import { Injectable } from "@nestjs/common";
import { Queue } from "bullmq";

@Injectable()
export class CadastroService {
  constructor(@InjectQueue("emails") private readonly emails: Queue) {}

  async cadastrar(usuarioId: string) {
    await this.emails.add("boas-vindas", { usuarioId }, { jobId: `boas-vindas-${usuarioId}` });
  }
}
```

## Processar

```ts emails.processor.ts
import { OnWorkerEvent, Processor, WorkerHost } from "@nestjs/bullmq";
import { Logger } from "@nestjs/common";
import { Job } from "bullmq";

@Processor("emails", { concurrency: 10 })
export class EmailsProcessor extends WorkerHost {
  private readonly logger = new Logger(EmailsProcessor.name);

  async process(job: Job<{ usuarioId: string }>) {
    if (job.name === "boas-vindas") await this.enviar(job.data.usuarioId);
  }

  @OnWorkerEvent("failed")
  aoFalhar(job: Job, erro: Error) {
    this.logger.error({ jobId: job.id, tentativa: job.attemptsMade }, erro.message);
  }

  private async enviar(usuarioId: string) {}
}
```

> [!atencao] Vários @Process por classe era no Bull
>
> No BullMQ há **um** método `process`, e você decide pelo `job.name`.

## Separar API e worker

Crie um segundo arquivo de entrada, sem porta HTTP, só com os módulos dos processors:

```ts worker.ts
const app = await NestFactory.createApplicationContext(WorkerModule);
app.enableShutdownHooks(); // fecha os workers no SIGTERM
```
