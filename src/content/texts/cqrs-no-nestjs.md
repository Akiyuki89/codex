> [!definicao]
>
> **CQRS** separa o código que **muda** dados do código que **lê** dados. Um **command** pede uma ação e aplica as regras. Uma **query** responde a uma pergunta e não altera nada.

> [!analogia] O restaurante
>
> O pedido vai para a cozinha, com regra, ordem e conferência. O cardápio na parede só informa, já pronto para ser lido.
>
> Ninguém entra na cozinha para saber o preço do prato.

## Qual problema resolve

Quem escreve precisa de regra e consistência. Quem lê precisa de velocidade e de dados de várias tabelas juntos. Um modelo só tenta servir aos dois, e serve mal:

```animacao
leitura-e-escrita-separadas
```

| | Command | Query |
| --- | --- | --- |
| **Nome** | `PlaceOrder`, no imperativo | `GetOrderSummary` |
| **Passa pelas regras?** | Sim | Não precisa |
| **Devolve** | Pouco: um id | Exatamente o que a tela mostra |
| **Pode repetir à vontade?** | Só se for idempotente | Sim |

## Na prática

```bash
npm i @nestjs/cqrs
```

```ts place-order.command.ts
import { Command } from '@nestjs/cqrs';

// O tipo entre <> é o que o execute() devolve
export class PlaceOrderCommand extends Command<{ orderId: string }> {
  constructor(
    readonly customerId: string,
    readonly items: { productId: string; quantity: number }[],
  ) {
    super();
  }
}
```

```ts place-order.handler.ts
import { BadRequestException } from '@nestjs/common';
import { CommandHandler, type ICommandHandler } from '@nestjs/cqrs';
import { randomUUID } from 'node:crypto';
import { DataSource } from 'typeorm';
import { Order, OrderItem } from './order.entity';
import { PlaceOrderCommand } from './place-order.command';

@CommandHandler(PlaceOrderCommand)
export class PlaceOrderHandler implements ICommandHandler<PlaceOrderCommand> {
  constructor(private readonly dataSource: DataSource) {}

  async execute({ customerId, items }: PlaceOrderCommand) {
    if (items.length === 0) throw new BadRequestException('O pedido está vazio');

    const orderId = randomUUID();
    await this.dataSource.transaction(async (manager) => {
      await manager.insert(Order, { id: orderId, customerId, status: 'placed' });
      await manager.insert(
        OrderItem,
        items.map((item) => ({ ...item, orderId })),
      );
    });

    return { orderId };
  }
}
```

```ts get-orders.query.ts
import { Query } from '@nestjs/cqrs';

export interface OrderSummary {
  id: string;
  status: string;
  totalItems: number;
}

export class GetOrdersQuery extends Query<OrderSummary[]> {
  constructor(readonly customerId: string) {
    super();
  }
}
```

```ts get-orders.handler.ts
import { type IQueryHandler, QueryHandler } from '@nestjs/cqrs';
import { DataSource } from 'typeorm';
import { GetOrdersQuery, type OrderSummary } from './get-orders.query';

@QueryHandler(GetOrdersQuery)
export class GetOrdersHandler implements IQueryHandler<GetOrdersQuery> {
  constructor(private readonly dataSource: DataSource) {}

  // Direto ao SQL: a leitura não precisa montar entidades
  async execute({ customerId }: GetOrdersQuery): Promise<OrderSummary[]> {
    return this.dataSource.query(
      `SELECT o.id, o.status, SUM(i.quantity)::int AS "totalItems"
         FROM orders o
         JOIN order_items i ON i.order_id = o.id
        WHERE o.customer_id = $1
        GROUP BY o.id`,
      [customerId],
    );
  }
}
```

```ts orders.controller.ts
import { Body, Controller, Get, Param, Post } from '@nestjs/common';
import { CommandBus, QueryBus } from '@nestjs/cqrs';
import { GetOrdersQuery } from './get-orders.query';
import { PlaceOrderCommand } from './place-order.command';
import { PlaceOrderDto } from './place-order.dto';

@Controller('customers/:customerId/orders')
export class OrdersController {
  constructor(
    private readonly commands: CommandBus,
    private readonly queries: QueryBus,
  ) {}

  @Post()
  place(@Param('customerId') customerId: string, @Body() dto: PlaceOrderDto) {
    return this.commands.execute(new PlaceOrderCommand(customerId, dto.items));
  }

  @Get()
  list(@Param('customerId') customerId: string) {
    return this.queries.execute(new GetOrdersQuery(customerId));
  }
}
```

```ts orders.module.ts
import { Module } from '@nestjs/common';
import { CqrsModule } from '@nestjs/cqrs';
import { GetOrdersHandler } from './get-orders.handler';
import { OrdersController } from './orders.controller';
import { PlaceOrderHandler } from './place-order.handler';

@Module({
  imports: [CqrsModule.forRoot()],
  controllers: [OrdersController],
  providers: [PlaceOrderHandler, GetOrdersHandler],
})
export class OrdersModule {}
```

O **bus** só encontra o handler certo para cada mensagem. Ele é uma chamada de método com um endereço no meio, dentro do mesmo processo. Não é uma fila.

## Você não precisa ir até o fim

CQRS é uma escala. Pare no primeiro degrau que resolve:

| Degrau | O que muda | Custo |
| --- | --- | --- |
| **1. Métodos separados** | Uma classe lê, outra escreve | Quase nenhum |
| **2. Commands e queries** | Handlers e buses, um banco só | Mais arquivos |
| **3. Modelo de leitura próprio** | Tabela ou view pronta para a tela | Alguém precisa atualizá-la |
| **4. Bancos separados** | Um para escrever, outro para ler | A leitura fica **atrasada** |

Do terceiro em diante, o usuário salva e pode não ver a mudança na tela seguinte. Esse atraso precisa caber no produto.

> [!sim] Use quando
>
> - A leitura e a escrita têm formatos bem diferentes.
> - Uma delas precisa escalar sozinha.
> - O caso de uso tem regra, e merece um lugar só dele.

> [!nao] Não use quando
>
> - É um cadastro.
> - O motivo é “todo mundo usa”.

## Erros comuns

### 1. Query que grava

“Buscar e marcar como lido” são duas intenções. Faça um command para a segunda.

### 2. Command que chama command

A sequência some dentro dos handlers. Escreva o fluxo em um lugar só.

### 3. Confiar no EventBus

O `EventBus` do pacote também vive na memória, como o [EventEmitter](/conceitos/eventos-de-dominio-no-nestjs). O que não pode se perder vai para o [outbox](/conceitos/outbox-e-inbox).
