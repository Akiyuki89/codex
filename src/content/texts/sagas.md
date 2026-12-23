> [!definicao]
>
> **Saga** é uma operação longa, dividida em passos que ficam em **serviços diferentes**. Cada passo tem a sua transação. Se um falha, os anteriores são **compensados**: outra ação desfaz o efeito.

> [!analogia] A viagem
>
> Você compra o voo, reserva o hotel e aluga o carro, em três empresas. Se não há carro, ninguém volta no tempo: você **cancela** o hotel e **pede o reembolso** do voo.
>
> O cancelamento é uma ação nova. Ela aparece no extrato.

## Qual problema resolve

Não existe `ROLLBACK` entre serviços. Cada um tem o seu banco, e o commit do primeiro já valeu quando o terceiro falha:

```animacao
saga-com-compensacao
```

| Passo | Ação | Compensação |
| --- | --- | --- |
| 1 | Cobrar o cartão | Reembolsar |
| 2 | Reservar o estoque | Liberar a reserva |
| 3 | Agendar a entrega | Cancelar a entrega |

As compensações rodam **na ordem inversa**.

## Orchestration ou choreography?

> [!sim] Orchestration
>
> Um coordenador decide o próximo passo: “cobre”, “agora reserve”, “falhou, reembolse”.

> [!sim] Choreography
>
> Não há coordenador. Cada serviço ouve um evento, faz a sua parte e publica outro.

| | Orchestration | Choreography |
| --- | --- | --- |
| **Onde está o fluxo?** | Em um arquivo | Espalhado pelos serviços |
| **“Em que passo está o pedido 42?”** | Uma consulta | Uma investigação |
| **Acoplamento** | O coordenador conhece todos | Todos conhecem os eventos |
| **Incluir um passo** | Muda o coordenador | Muda quem ouve o quê |
| **Risco** | Coordenador com regra demais | Ninguém enxerga o todo |
| **Combina com** | Fluxo com ordem e compensação | Reações independentes, 2 ou 3 passos |

Na dúvida, com dinheiro no meio, prefira **orchestration**.

## Orchestration no Nest

O coordenador precisa **lembrar onde parou**, mesmo depois de um deploy. O pacote oficial `@nestjs/workflows` grava cada passo no seu banco:

```bash
npm i @nestjs/workflows
```

```ts order-fulfilment.workflow.ts
import { Workflow, type WorkflowContext, type WorkflowRunner } from '@nestjs/workflows';
import { DeliveryClient } from './delivery.client';
import { PaymentsClient } from './payments.client';
import { StockClient } from './stock.client';

export interface FulfilmentInput {
  orderId: string;
  total: number;
}

@Workflow('order-fulfilment')
export class OrderFulfilmentWorkflow implements WorkflowRunner<FulfilmentInput, void> {
  constructor(
    private readonly payments: PaymentsClient,
    private readonly stock: StockClient,
    private readonly delivery: DeliveryClient,
  ) {}

  async run(ctx: WorkflowContext, { orderId, total }: FulfilmentInput) {
    // Cada passo traz a ação e como desfazê-la
    await ctx.step(
      'charge',
      ({ idempotencyKey }) => this.payments.charge(orderId, total, idempotencyKey),
      {
        compensate: ({ chargeId }, { idempotencyKey }) =>
          this.payments.refund(chargeId, idempotencyKey),
      },
    );

    await ctx.step(
      'reserve-stock',
      ({ idempotencyKey }) => this.stock.reserve(orderId, idempotencyKey),
      { compensate: ({ reservationId }) => this.stock.release(reservationId) },
    );

    // Se este falhar de vez, o estoque é liberado e o cartão, reembolsado
    await ctx.step(
      'schedule-delivery',
      ({ idempotencyKey }) => this.delivery.schedule(orderId, idempotencyKey),
      { retry: { attempts: 3, backoff: { delay: '1s' } } },
    );
  }
}
```

```ts orders.service.ts
import { Injectable } from '@nestjs/common';
import { WorkflowClient } from '@nestjs/workflows';
import { DataSource } from 'typeorm';
import { Order } from './order.entity';
import { OrderFulfilmentWorkflow } from './order-fulfilment.workflow';

@Injectable()
export class OrdersService {
  constructor(
    private readonly dataSource: DataSource,
    private readonly workflows: WorkflowClient,
  ) {}

  async place(orderId: string, total: number) {
    await this.dataSource.transaction(async (manager) => {
      await manager.insert(Order, { id: orderId, total });

      // Na mesma transação: a saga existe se, e só se, o pedido existir
      await this.workflows.start(
        OrderFulfilmentWorkflow,
        { orderId, total },
        { id: `order-${orderId}`, transaction: manager },
      );
    });
  }
}
```

```ts app.module.ts
import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { WorkflowStorage, WorkflowsModule } from '@nestjs/workflows';
import { fromTypeOrm, PostgresWorkflowStore } from '@nestjs/workflows/postgres';
import { DataSource } from 'typeorm';
import { DeliveryClient } from './delivery.client';
import { Order } from './order.entity';
import { OrderFulfilmentWorkflow } from './order-fulfilment.workflow';
import { OrdersService } from './orders.service';
import { PaymentsClient } from './payments.client';
import { StockClient } from './stock.client';

@Module({
  imports: [
    TypeOrmModule.forRoot({
      type: 'postgres',
      url: process.env.DATABASE_URL,
      entities: [Order],
    }),
    WorkflowsModule.forRoot(),
  ],
  providers: [
    {
      provide: PostgresWorkflowStore,
      inject: [DataSource, WorkflowStorage],
      useFactory: (dataSource: DataSource, storage: WorkflowStorage) =>
        new PostgresWorkflowStore({ executor: fromTypeOrm(dataSource) }, storage),
    },
    OrderFulfilmentWorkflow,
    OrdersService,
    PaymentsClient,
    StockClient,
    DeliveryClient,
  ],
})
export class AppModule {}
```

Quando a instância volta, o `run()` recomeça do início, mas os passos prontos devolvem o resultado gravado. Por isso, tudo o que toca o mundo de fora fica **dentro de um step**, inclusive a data e o número aleatório.

> [!atencao] Um passo roda “pelo menos uma vez”
>
> O processo pode cair depois de cobrar e antes de anotar. A `idempotencyKey` é a mesma em todas as tentativas. [Envie-a adiante](/conceitos/idempotencia-end-to-end).

## O que não tem volta

Um e-mail enviado não é compensável. Deixe os passos sem volta **para o fim**, depois do último que pode falhar.

E enquanto a saga corre, os outros enxergam o meio do caminho. Mostre isso: um pedido “em processamento” é um estado legítimo.

## Erros comuns

### 1. Saga dentro de um banco só

Se cabe em uma [transação](/conceitos/transaction-boundary-e-consistencia), use a transação.

### 2. Compensação que pode falhar e ninguém vê

O reembolso também dá erro. Ele precisa de nova tentativa e, no fim, de um alerta para uma pessoa.

### 3. Guardar o progresso na memória

As sagas do `@nestjs/cqrs` reagem a eventos, mas esquecem tudo ao reiniciar. Servem para reações rápidas, não para dinheiro.

### 4. Coordenador com regra de negócio

Ele decide a **ordem**. Quem sabe se há estoque é o serviço de estoque.
