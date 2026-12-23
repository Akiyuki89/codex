> [!definicao]
>
> **Evento de domínio** é o registro de algo que **já aconteceu** e importa para o negócio: `OrderPaid`, `UserRegistered`. No Nest, o **EventEmitter** entrega esse aviso a quem quiser ouvir, dentro do mesmo processo.

> [!analogia] “Pedido pronto!”
>
> O cozinheiro grita uma vez. O garçom leva o prato, e o caixa fecha a conta. Ele não precisa saber quem ouviu.
>
> Mas quem estava fora da cozinha na hora não ouviu, e ninguém vai repetir.

## Qual problema resolve

> [!nao] O service que chama todo mundo
>
> `OrdersService` conhece e-mail, nota fiscal e pontos. Cada novidade mexe nele, e um erro no e-mail atrapalha o pagamento.

> [!sim] O service que só avisa
>
> Ele marca o pedido como pago e emite `order.paid`. Quem se interessa escuta.

## Na prática

```bash
npm i @nestjs/event-emitter
```

```ts app.module.ts
import { Module } from '@nestjs/common';
import { EventEmitterModule } from '@nestjs/event-emitter';
import { OrdersModule } from './orders.module';

@Module({
  imports: [EventEmitterModule.forRoot(), OrdersModule],
})
export class AppModule {}
```

```ts order-paid.event.ts
// No passado: é um fato, não uma ordem
export class OrderPaidEvent {
  static readonly eventName = 'order.paid';

  constructor(
    readonly orderId: string,
    readonly customerId: string,
    readonly paidAt: Date,
  ) {}
}
```

```ts orders.service.ts
import { ConflictException, Injectable } from '@nestjs/common';
import { EventEmitter2 } from '@nestjs/event-emitter';
import { DataSource } from 'typeorm';
import { Order } from './order.entity';
import { OrderPaidEvent } from './order-paid.event';

@Injectable()
export class OrdersService {
  constructor(
    private readonly dataSource: DataSource,
    private readonly events: EventEmitter2,
  ) {}

  async markAsPaid(orderId: string) {
    const order = await this.dataSource.transaction(async (manager) => {
      const found = await manager.findOneByOrFail(Order, { id: orderId });
      const { affected } = await manager.update(
        Order,
        { id: orderId, status: 'placed' },
        { status: 'paid' },
      );
      if (!affected) throw new ConflictException('Este pedido já foi pago');

      return found;
    });

    // Só depois do commit: antes dele, o fato ainda não aconteceu
    this.events.emit(
      OrderPaidEvent.eventName,
      new OrderPaidEvent(order.id, order.customerId, new Date()),
    );
  }
}
```

```ts loyalty.listener.ts
import { Injectable, Logger } from '@nestjs/common';
import { OnEvent } from '@nestjs/event-emitter';
import { OrderPaidEvent } from './order-paid.event';

@Injectable()
export class LoyaltyListener {
  private readonly logger = new Logger(LoyaltyListener.name);

  @OnEvent(OrderPaidEvent.eventName)
  addPoints(event: OrderPaidEvent) {
    this.logger.log(`Pontos do pedido ${event.orderId} para ${event.customerId}`);
  }
}
```

O listener é um provider comum: registre-o no módulo dele.

## O que o emit faz, e o que não faz

| | `emit()` | `emitAsync()` |
| --- | --- | --- |
| **Espera o listener assíncrono?** | Não | Sim, todos |
| **Listener com erro** | Vai para o log | Vai para o log |
| **Os outros listeners** | Rodam assim mesmo | Rodam assim mesmo |
| **Quem emitiu fica sabendo?** | Não | Só com `suppressErrors: false` |

> [!atencao] `suppressErrors: false` com `emit()`
>
> O erro não volta para quem emitiu. Ele vira uma promise rejeitada sem dono, e o Node **encerra o processo**. Use essa opção apenas com `emitAsync()`.

Se o erro do listener precisa cancelar a operação, ele não é um efeito colateral. Chame o método direto.

## EventEmitter não é mensageria

O evento vive na memória. Se o processo cair logo depois do commit, o aviso some, e ninguém percebe:

```animacao
evento-perdido
```

| | EventEmitter | Fila ou broker |
| --- | --- | --- |
| **Onde o evento fica** | Na memória | Em disco ou réplica |
| **O processo caiu** | Perdeu | Entrega depois |
| **Outras réplicas e serviços** | Não ouvem | Ouvem |
| **Nova tentativa** | Não tem | Tem |
| **Serve para** | Limpar um cache, contar uma métrica | Cobrar, enviar e-mail, avisar outro serviço |

## Quando o evento não pode se perder: outbox

Gravar no banco e publicar no broker são duas operações. Entre uma e outra, tudo pode cair. O **outbox** guarda o evento **na mesma transação** do dado e publica depois:

```fluxo
Transação: o pedido e a linha do outbox
Commit: os dois valem, ou nenhum
Publicador: lê a linha e envia
Broker ou handler: recebe, e a linha é baixada
```

O Nest tem um pacote oficial para isso, com as tabelas prontas:

```bash
npm i @nestjs/outbox
```

```ts app.module.ts
import { Module } from '@nestjs/common';
import { OutboxModule, OutboxStorage } from '@nestjs/outbox';
import { fromTypeOrm, PostgresOutboxStore } from '@nestjs/outbox/postgres';
import { TypeOrmModule } from '@nestjs/typeorm';
import { DataSource } from 'typeorm';
import { OrdersModule } from './orders.module';

@Module({
  imports: [
    TypeOrmModule.forRoot({
      type: 'postgres',
      url: process.env.DATABASE_URL,
      autoLoadEntities: true,
    }),
    OutboxModule.forRoot({
      retry: { attempts: 10, backoff: { delay: '1s', maxDelay: '1m' } },
    }),
    OrdersModule,
  ],
  providers: [
    {
      provide: PostgresOutboxStore,
      inject: [DataSource, OutboxStorage],
      useFactory: (dataSource: DataSource, storage: OutboxStorage) =>
        new PostgresOutboxStore({ executor: fromTypeOrm(dataSource) }, storage),
    },
  ],
})
export class AppModule {}
```

```ts orders.service.ts
import { ConflictException, Injectable } from '@nestjs/common';
import { Outbox } from '@nestjs/outbox';
import { DataSource, type EntityManager } from 'typeorm';
import { Order } from './order.entity';

@Injectable()
export class OrdersService {
  constructor(
    private readonly dataSource: DataSource,
    private readonly outbox: Outbox<EntityManager>,
  ) {}

  async markAsPaid(orderId: string) {
    await this.dataSource.transaction(async (manager) => {
      const { affected } = await manager.update(
        Order,
        { id: orderId, status: 'placed' },
        { status: 'paid' },
      );
      if (!affected) throw new ConflictException('Este pedido já foi pago');

      // O manager da transação: se ela for desfeita, o evento também é
      await this.outbox.add(manager, { topic: 'order.paid', payload: { orderId } });
    });

    this.outbox.notify(); // publica agora, sem esperar a próxima checagem
  }
}
```

```ts invoice.handler.ts
import { Injectable } from '@nestjs/common';
import { OnOutboxMessage, type OutboxHandlerContext } from '@nestjs/outbox';
import { DataSource, type EntityManager } from 'typeorm';
import { Invoice } from './invoice.entity';

@Injectable()
export class InvoiceHandler {
  constructor(private readonly dataSource: DataSource) {}

  @OnOutboxMessage('order.paid', { consumer: 'invoice' })
  async create(payload: { orderId: string }, context: OutboxHandlerContext<EntityManager>) {
    await this.dataSource.transaction(async (manager) => {
      // Se esta mensagem já foi processada, o conteúdo não roda de novo
      await context.processInTransaction(manager, async () => {
        await manager.insert(Invoice, { orderId: payload.orderId });
      });
    });
  }
}
```

Em produção, crie as tabelas no deploy: `npx @nestjs/outbox migrate`.

## A entrega é “pelo menos uma vez”

O publicador pode cair **depois** de enviar e **antes** de dar baixa na linha. Quando volta, envia de novo. Isso vale para quase todo sistema distribuído. Conte com a repetição, e faça o consumidor ser [idempotente](/conceitos/idempotencia):

| O consumidor | Proteção |
| --- | --- |
| Grava no mesmo banco | `processInTransaction`: o id da mensagem e o dado valem juntos |
| Chama uma API de fora | Envie o id da mensagem como chave de idempotência |
| Envia um e-mail | Guarde o id depois de enviar. Um repetido, raro, é aceitável |

## Erros comuns

### 1. Emitir antes do commit

A transação é desfeita, mas o e-mail de “pagamento aprovado” já foi.

### 2. Mandar a entidade inteira

O evento vira um contrato com o formato da sua tabela. Mande ids e o que não muda mais.

### 3. Dar nome de ordem

`send.email` diz o que fazer. `order.paid` conta o que houve, e cada um decide.

### 4. Encadear eventos

Um evento que emite outro, que emite outro: ninguém mais sabe seguir o fluxo. Se há uma sequência, escreva a sequência em um lugar só.
