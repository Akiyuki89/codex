> [!definicao]
>
> **Scheduling** é executar código **em um horário**, e não em resposta a uma requisição. No Nest, isso é um `@Cron()` em cima de um método.

> [!analogia] Três pessoas, o mesmo alarme
>
> Quem mora sozinho põe o alarme, acorda e tira o lixo.
>
> Quando três pessoas dividem o apartamento e todas põem o mesmo alarme, as três se levantam. Alguém precisa ficar responsável.

## Na prática

```bash
npm i @nestjs/schedule
```

```ts app.module.ts
import { Module } from '@nestjs/common';
import { ScheduleModule } from '@nestjs/schedule';
import { ReportsJob } from './reports.job';

@Module({
  imports: [ScheduleModule.forRoot()], // uma vez só, no módulo raiz
  providers: [ReportsJob],
})
export class AppModule {}
```

```ts reports.job.ts
import { Injectable, Logger } from '@nestjs/common';
import { Cron } from '@nestjs/schedule';

@Injectable()
export class ReportsJob {
  private readonly logger = new Logger(ReportsJob.name);

  @Cron('0 2 * * *', { name: 'daily-report', timeZone: 'America/Sao_Paulo' })
  async run() {
    this.logger.log('Gerando o relatório do dia');
  }
}
```

| Decorator | Quando roda |
| --- | --- |
| `@Cron('0 2 * * *')` | Em um horário |
| `@Interval(30_000)` | A cada 30 segundos |
| `@Timeout(5_000)` | Uma vez, 5 segundos depois de iniciar |

### Como ler a expressão

| Expressão | Significa |
| --- | --- |
| `0 2 * * *` | Todo dia, às 2h |
| `*/15 * * * *` | A cada 15 minutos |
| `0 9 * * 1-5` | De segunda a sexta, às 9h |
| `0 0 1 * *` | No dia 1º, à meia-noite |
| `*/10 * * * * *` | A cada 10 segundos: com seis campos, o primeiro é o segundo |

A ordem é minuto, hora, dia do mês, mês e dia da semana.

## O problema das réplicas

O agendador vive **dentro do processo**. Três réplicas da API são três agendadores, com o mesmo alarme:

```animacao
cron-em-tres-replicas
```

Ele passa despercebido no desenvolvimento, porque lá existe uma réplica só.

## Quatro saídas

| Saída | Como funciona | Quando escolher |
| --- | --- | --- |
| **Leader election** | Uma réplica é a responsável. Se ela cair, outra assume | Muitas tarefas, ou uma conexão que só uma réplica pode ter |
| **Distributed lock** | Quem pega a trava primeiro executa | Poucas tarefas, dentro da própria API |
| **Scheduler externo** | Kubernetes CronJob ou EventBridge inicia o processo | Tarefa longa ou pesada |
| **Queue** | O horário só cria um job, e um worker executa | Precisa de nova tentativa e histórico |

### Com lock

O pacote oficial `@nestjs/locks` põe uma tarefa em uma réplica só. A trava fica em um lugar que todas enxergam, como o Redis:

```ts invoices.job.ts
import { Injectable } from '@nestjs/common';
import { LocksContext, OnOneInstance, WithoutOverlapping } from '@nestjs/locks';
import { Cron } from '@nestjs/schedule';
import { InvoicesService } from './invoices.service';

@Injectable()
export class InvoicesJob {
  constructor(
    private readonly invoices: InvoicesService,
    private readonly locks: LocksContext,
  ) {}

  @Cron('0 2 * * *', { timeZone: 'America/Sao_Paulo' })
  @OnOneInstance({ key: 'invoices:export' }) // as outras réplicas pulam
  @WithoutOverlapping({ key: 'invoices:export' }) // uma de cada vez
  async export() {
    // Se a trava for perdida no meio, o signal manda parar
    await this.invoices.exportPending(this.locks.signal);
  }
}
```

```ts app.module.ts
import { Module } from '@nestjs/common';
import { LocksModule } from '@nestjs/locks';
import { ScheduleModule } from '@nestjs/schedule';
import { InvoicesJob } from './invoices.job';
import { InvoicesService } from './invoices.service';
import { RedisLockStore } from './redis-lock.store';

@Module({
  imports: [ScheduleModule.forRoot(), LocksModule.forRoot({ ttl: '30s' })],
  providers: [RedisLockStore, InvoicesJob, InvoicesService],
})
export class AppModule {}
```

```ts redis-lock.store.ts
import { Injectable, type OnApplicationShutdown } from '@nestjs/common';
import { type LockAcquireResult, LocksStorage, type LockStore } from '@nestjs/locks';
import { Redis } from 'ioredis';

// Cada script roda inteiro no Redis, sem ninguém no meio
const ACQUIRE = `
if redis.call('SET', KEYS[1], ARGV[1], 'NX', 'PX', ARGV[2]) then
  return redis.call('INCR', KEYS[2])
end
return 0`;

// Só o dono renova ou solta
const RENEW = `
if redis.call('GET', KEYS[1]) == ARGV[1] then
  return redis.call('PEXPIRE', KEYS[1], ARGV[2])
end
return 0`;

const RELEASE = `
if redis.call('GET', KEYS[1]) == ARGV[1] then
  return redis.call('DEL', KEYS[1])
end
return 0`;

@Injectable()
export class RedisLockStore implements LockStore, OnApplicationShutdown {
  private readonly redis = new Redis(process.env.REDIS_URL!);

  constructor(storage: LocksStorage) {
    storage.registerSource(this);
  }

  async acquire(key: string, owner: string, ttl: number): Promise<LockAcquireResult> {
    const token = Number(
      await this.redis.eval(ACQUIRE, 2, `lock:${key}`, 'lock-token', owner, ttl),
    );

    return token > 0 ? { acquired: true, fencingToken: token } : { acquired: false };
  }

  async renew(key: string, owner: string, ttl: number) {
    return (await this.redis.eval(RENEW, 1, `lock:${key}`, owner, ttl)) === 1;
  }

  async release(key: string, owner: string) {
    return (await this.redis.eval(RELEASE, 1, `lock:${key}`, owner)) === 1;
  }

  async onApplicationShutdown() {
    await this.redis.quit();
  }
}
```

A trava vence em 30 segundos e é renovada enquanto a réplica está viva. Se ela cair, outra assume no próximo horário. Com `app.enableShutdownHooks()` no `main.ts`, um deploy devolve a trava em cerca de um segundo, em vez de deixá-la vencer.

### Com fila

O [BullMQ](/conceitos/filas-de-tarefas) guarda o agendamento no Redis, com um id. Registrar de novo, de qualquer réplica, só atualiza o mesmo:

```ts reports.scheduler.ts
import { InjectQueue } from '@nestjs/bullmq';
import { Injectable, type OnApplicationBootstrap } from '@nestjs/common';
import { Queue } from 'bullmq';

@Injectable()
export class ReportsScheduler implements OnApplicationBootstrap {
  constructor(@InjectQueue('reports') private readonly queue: Queue) {}

  async onApplicationBootstrap() {
    await this.queue.upsertJobScheduler(
      'daily-report', // o mesmo id em todas as réplicas
      { pattern: '0 2 * * *', tz: 'America/Sao_Paulo' },
      { name: 'daily-report', opts: { attempts: 3, removeOnComplete: 100 } },
    );
  }
}
```

```ts reports.processor.ts
import { Processor, WorkerHost } from '@nestjs/bullmq';
import { Logger } from '@nestjs/common';
import type { Job } from 'bullmq';

@Processor('reports')
export class ReportsProcessor extends WorkerHost {
  private readonly logger = new Logger(ReportsProcessor.name);

  async process(job: Job) {
    this.logger.log(`Executando ${job.name}, tentativa ${job.attemptsMade + 1}`);
  }
}
```

## Faça o que está pendente, não “o de ontem”

O horário que passou com a aplicação fora do ar **não é recuperado**. Escreva a tarefa para que a próxima execução resolva o atraso:

> [!nao] Depende de rodar todo dia
>
> “Exportar os pedidos de ontem.” Se falhar na terça, a segunda-feira nunca é exportada.

> [!sim] Recupera sozinha
>
> “Exportar todo pedido ainda sem nota.” Se falhar na terça, a quarta resolve as duas.

E mesmo com a trava, trate a tarefa como algo que **pode rodar duas vezes**. Trava reduz a repetição. Quem garante o resultado é a [idempotência](/conceitos/idempotencia).

## Erros comuns

### 1. Esquecer o fuso

O servidor costuma estar em UTC. Sem `timeZone`, “às 2h” vira 23h em São Paulo.

### 2. Chamar `forRoot()` em vários módulos

Cada chamada registra todas as tarefas de novo, e elas rodam em dobro.

### 3. Achar que `waitForCompletion` resolve

Ele evita que a tarefa se sobreponha **naquele processo**. As outras réplicas não sabem de nada.

### 4. Não perceber que parou

O erro aparece no log. A tarefa que **deixou de rodar** não aparece em lugar nenhum. Registre a hora da última execução e crie um alerta para quando ela ficar velha.
