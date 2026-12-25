> [!definicao]
>
> O **BullMQ 6** saiu em julho de 2026. Removeu APIs antigas e separou a fila do lugar onde ela é guardada.

> [!analogia] A reforma da cozinha
>
> As gavetas que ninguém usava saíram. E agora o fogão aceita **gás ou elétrico**: a receita é a mesma, e você escolhe a energia da casa.

## O que saiu

| Saiu | Use |
| --- | --- |
| `repeat` no `add` | `upsertJobScheduler` |
| `debounce` | `deduplication` |
| `job.discard()` | `throw new UnrecoverableError()` |
| `queue.client` | O backend, com `getBackend()` |
| Estado `paused` | Os jobs contam como `waiting` |
| ioredis junto do pacote | `npm install ioredis` |

`worker.resume()` agora devolve uma promise: use `await`.

> [!nao] Atualizar e confiar no silêncio
>
> JavaScript sem tipos não avisa. O `repeat` antigo é aceito, e a tarefa diária **para de acontecer**. Procure por `repeat:` antes de subir.

## Filas no PostgreSQL

```ts
import { createPostgresBackend, Queue } from "bullmq";

const emails = new Queue(
  "emails",
  { connection: { connectionString: "postgres://loja:senha@localhost:5432/loja", migrate: true } },
  createPostgresBackend,
);
```

O uso de `Queue` e `Worker` continua igual. É preciso instalar o `pg` e passar o `createPostgresBackend` nos dois.

O `migrate: true` cria as tabelas. Sem ele, em um banco novo, a fila falha com `SchemaMigrationRequiredError`.

| Fique com o Redis se | Considere o PostgreSQL se |
| --- | --- |
| Há muito volume | Você não quer operar mais um servidor |
| Já tem Redis | Poucos jobs, e o banco já existe |

O Redis continua sendo o padrão e o caminho mais testado, segundo a [documentação do BullMQ](https://docs.bullmq.io).

> [!atencao] Relay ainda é experimental
>
> A versão 6 também traz o **Relay**, para avisar outros processos sem criar jobs. A própria documentação diz que ele pode mudar.
