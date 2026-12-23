> [!definicao]
>
> **Outbox** guarda a mensagem a enviar na mesma transação do dado. **Inbox** guarda o id da mensagem recebida na mesma transação do efeito. Um cuida de **não perder**. O outro, de **não repetir**.

> [!analogia] A caixa de saída e o livro de protocolo
>
> Você deixa a carta na caixa de saída da empresa, e o mensageiro passa depois. Se ele faltar hoje, leva amanhã.
>
> Do outro lado, a recepção anota o número de cada carta. Se a mesma chegar de novo, ela vê que já foi entregue.

## O problema das duas gravações

Salvar no banco e publicar no broker são **dois sistemas**. Não há transação que cubra os dois:

| Ordem | Se cair no meio |
| --- | --- |
| Salva, depois publica | O pedido existe, e ninguém fica sabendo |
| Publica, depois salva | Todos reagem a um pedido que não existe |

O outbox reduz tudo a **uma** gravação, no banco. A publicação vira um trabalho separado, que pode ser repetido.

```fluxo
Transação: dado + linha no outbox
Commit
Publicador: lê e envia
Broker
Inbox do consumidor: já vi este id?
```

O módulo anterior mostrou o [pacote oficial](/conceitos/eventos-de-dominio-no-nestjs). Aqui, você vê o mecanismo por dentro.

## Outbox: quem envia

```sql
CREATE TABLE outbox (
  id           uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  topic        text        NOT NULL,
  payload      jsonb       NOT NULL,
  created_at   timestamptz NOT NULL DEFAULT now(),
  published_at timestamptz
);

-- Só as pendentes: o índice continua pequeno
CREATE INDEX outbox_pending ON outbox (created_at) WHERE published_at IS NULL;
```

```ts place-order.use-case.ts
import { Injectable } from '@nestjs/common';
import { randomUUID } from 'node:crypto';
import { DataSource } from 'typeorm';

@Injectable()
export class PlaceOrderUseCase {
  constructor(private readonly dataSource: DataSource) {}

  async execute(customerId: string) {
    const orderId = randomUUID();

    await this.dataSource.transaction(async (manager) => {
      await manager.query('INSERT INTO orders (id, customer_id) VALUES ($1, $2)', [
        orderId,
        customerId,
      ]);
      await manager.query('INSERT INTO outbox (topic, payload) VALUES ($1, $2)', [
        'order.placed',
        JSON.stringify({ orderId, customerId }),
      ]);
    });

    return orderId;
  }
}
```

### O publicador

Com várias réplicas, duas podem ler a mesma linha. O `FOR UPDATE SKIP LOCKED` resolve: cada uma trava as suas, e **pula** as que já estão com a outra.

```animacao
publicadores-concorrentes
```

```ts outbox.publisher.ts
import { Injectable, Logger } from '@nestjs/common';
import { Interval } from '@nestjs/schedule';
import { DataSource } from 'typeorm';
import { Broker } from './broker';

@Injectable()
export class OutboxPublisher {
  private readonly logger = new Logger(OutboxPublisher.name);

  constructor(
    private readonly dataSource: DataSource,
    private readonly broker: Broker,
  ) {}

  @Interval(1_000)
  async publishPending() {
    await this.dataSource.transaction(async (manager) => {
      const rows: { id: string; topic: string; payload: object }[] = await manager.query(
        `SELECT id, topic, payload FROM outbox
          WHERE published_at IS NULL
          ORDER BY created_at
          LIMIT 50
          FOR UPDATE SKIP LOCKED`,
      );

      for (const row of rows) {
        try {
          await this.broker.publish(row.topic, row.payload, { messageId: row.id });
        } catch (error) {
          // Para aqui e tenta de novo no próximo ciclo, a partir desta
          this.logger.error(`Falha ao publicar ${row.id}`, (error as Error).stack);
          break;
        }
        await manager.query('UPDATE outbox SET published_at = now() WHERE id = $1', [
          row.id,
        ]);
      }
    });
  }
}
```

A trava dura enquanto a transação está aberta. Por isso, o lote é pequeno, e o broker precisa de um timeout curto.

Se o processo cair depois do `publish` e antes do commit, a linha volta a ficar pendente e **sai de novo**. O outbox garante “pelo menos uma vez”. O resto é com o inbox.

## Inbox: quem recebe

```sql
CREATE TABLE inbox (
  consumer     text        NOT NULL,
  message_id   uuid        NOT NULL,
  processed_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (consumer, message_id)
);
```

```ts reserve-stock.consumer.ts
import { Injectable } from '@nestjs/common';
import { DataSource } from 'typeorm';

@Injectable()
export class ReserveStockConsumer {
  constructor(private readonly dataSource: DataSource) {}

  async handle(messageId: string, payload: { orderId: string }) {
    await this.dataSource.transaction(async (manager) => {
      const inserted: unknown[] = await manager.query(
        `INSERT INTO inbox (consumer, message_id) VALUES ('reserve-stock', $1)
         ON CONFLICT DO NOTHING
         RETURNING message_id`,
        [messageId],
      );
      if (inserted.length === 0) return; // já processada

      // Na mesma transação: se falhar, o id some junto, e a próxima entrega funciona
      await manager.query('INSERT INTO reservations (order_id) VALUES ($1)', [
        payload.orderId,
      ]);
    });
  }
}
```

A chave tem o nome do **consumidor**: a mesma mensagem é legítima para o estoque e para a nota fiscal.

O inbox protege o **seu banco**. Se o consumidor chama uma API de fora, a proteção precisa seguir com a chamada: é a [idempotência end-to-end](/conceitos/idempotencia-end-to-end).

## O que cuidar em produção

- **Limpeza:** apague as linhas publicadas e os ids antigos. Guarde os ids por mais tempo do que uma mensagem pode demorar para voltar.
- **Alerta:** meça a idade da linha pendente mais velha. Se ela cresce, o publicador parou.
- **Mensagem com defeito:** depois de algumas falhas, separe-a (**dead letter**), ou ela trava as que vêm atrás.
- **Ordem:** com vários publicadores, a ordem não é garantida. Se ela importa, separe por chave, como o id do pedido.

Escreva à mão para entender. Em produção, prefira o `@nestjs/outbox`, que já trata disso tudo.

## Erros comuns

### 1. Gravar o outbox fora da transação

É o mesmo problema das duas gravações, com uma tabela a mais.

### 2. Conferir o id e só gravar no fim

Entre o `SELECT` e o `INSERT`, outra réplica passa. Quem decide é a chave única.

### 3. Outbox para tudo

Limpar um cache não precisa disso. Use onde perder o aviso custa caro.
