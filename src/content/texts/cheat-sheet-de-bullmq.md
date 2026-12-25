## O mínimo

```ts
const connection = { host: "localhost", port: 6379 };
const fila = new Queue("emails", { connection });
const worker = new Worker("emails", async (job) => {}, { connection });
const eventos = new QueueEvents("emails", { connection });
```

## Opções do job

| Opção | Para quê |
| --- | --- |
| `jobId: "recibo-7"` | Não entrar duas vezes (sem `:`) |
| `delay: 5000` | Rodar depois |
| `attempts: 5` | Total de execuções |
| `backoff: { type: "exponential", delay: 1000, jitter: 0.5 }` | A espera entre tentativas |
| `priority: 1` | Menor número sai antes |
| `lifo: true` | Entra no começo da fila |
| `deduplication: { id, ttl }` | Juntar pedidos iguais |
| `removeOnComplete: { age, count }` | A retenção dos concluídos |
| `removeOnFail: { age }` | A retenção dos falhos |

## Opções do worker

| Opção | Padrão |
| --- | --- |
| `concurrency` | 1 |
| `limiter: { max, duration }` | Sem limite |
| `lockDuration` | 30000 |
| `stalledInterval` | 30000 |
| `maxStalledCount` | 1 |

## Operar a fila

| Chamada | O que faz |
| --- | --- |
| `fila.getJobCounts()` | Quantos em cada estado |
| `fila.pause()` / `fila.resume()` | Para e volta |
| `fila.getFailed(0, 9)` | Os falhos |
| `job.retry()` | Tenta de novo |
| `fila.retryJobs()` | Repete todos os falhos |
| `fila.clean(ms, limite, "completed")` | Apaga os antigos |
| `fila.drain()` | Descarta quem espera |
| `fila.obliterate()` | Apaga **tudo** |
| `fila.setGlobalConcurrency(n)` | O teto da fila inteira |
| `fila.upsertJobScheduler(id, { pattern, tz })` | Agenda |

## Erros com significado

| Lance | Resultado |
| --- | --- |
| `new Error()` | Falha, e tenta de novo |
| `new UnrecoverableError()` | Falha, e para |
| `Worker.RateLimitError()` | Volta para a fila, sem contar falha |

## Antes de ir para produção

- [ ] Redis com AOF e `noeviction`, separado do cache
- [ ] `attempts`, `backoff` e retenção definidos
- [ ] Efeito protegido contra repetição
- [ ] `worker.on("error")` e `worker.on("failed")`
- [ ] `worker.close()` no `SIGTERM`
- [ ] Alerta de atraso, falha e stalled
- [ ] Painel com login
