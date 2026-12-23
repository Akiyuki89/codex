> [!definicao]
>
> **Clean Architecture** organiza o código para que as **regras do negócio não dependam da tecnologia**. O banco, o HTTP e até o Nest dependem das regras. Nunca o contrário.

> [!analogia] A tomada
>
> A geladeira não sabe se a energia vem de usina, painel solar ou gerador. Ela conhece a **tomada**.
>
> A tomada é o contrato. Quem fornece se adapta a ele, e trocar de fornecedor não troca a geladeira.

## Arquitetura não é pasta

Criar `domain/`, `application/` e `infra/` não resolve nada sozinho. O que importa é **para onde os imports apontam**.

```fluxo
Transport: controller, consumer, cron
Application: o caso de uso
Domain: as regras
```

A infraestrutura fica do outro lado e **também aponta para dentro**: ela implementa os contratos (**ports**) que a aplicação declarou.

```animacao
direcao-das-dependencias
```

| Camada | Responde | Pode importar |
| --- | --- | --- |
| **Domain** | O que é permitido? | Nada de fora |
| **Application** | Em que ordem acontece? | Domain |
| **Infrastructure** | Com qual tecnologia? | Application e Domain |
| **Transport** | Como o pedido chega? | Application |

## Na prática

```ts domain/order.ts
// Nenhum import de Nest, ORM ou HTTP
export class OrderAlreadyPaidError extends Error {}

export class Order {
  constructor(
    readonly id: string,
    readonly total: number,
    private currentStatus: 'placed' | 'paid',
  ) {}

  get status() {
    return this.currentStatus;
  }

  pay() {
    if (this.currentStatus === 'paid') {
      throw new OrderAlreadyPaidError(`O pedido ${this.id} já foi pago`);
    }
    this.currentStatus = 'paid';
  }
}
```

```ts application/ports.ts
import type { Order } from '../domain/order';

// Classe abstrata: serve de tipo e de token de injeção
export abstract class OrdersRepository {
  abstract findById(id: string): Promise<Order | null>;
  abstract save(order: Order): Promise<void>;
}
```

```ts application/pay-order.use-case.ts
import { OrdersRepository } from './ports';

export class OrderNotFoundError extends Error {}

export class PayOrderUseCase {
  constructor(private readonly orders: OrdersRepository) {}

  async execute(orderId: string) {
    const order = await this.orders.findById(orderId);
    if (!order) throw new OrderNotFoundError(`Pedido ${orderId} não encontrado`);

    order.pay(); // a regra mora no domínio
    await this.orders.save(order);

    return { id: order.id, status: order.status };
  }
}
```

```ts infrastructure/typeorm-orders.repository.ts
import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { OrdersRepository } from '../application/ports';
import { Order } from '../domain/order';
import { OrderRow } from './order.row';

@Injectable()
export class TypeOrmOrdersRepository extends OrdersRepository {
  constructor(@InjectRepository(OrderRow) private readonly rows: Repository<OrderRow>) {
    super();
  }

  async findById(id: string) {
    const row = await this.rows.findOneBy({ id });

    return row && new Order(row.id, row.total, row.status); // linha → domínio
  }

  async save(order: Order) {
    await this.rows.update(order.id, { status: order.status });
  }
}
```

```ts transport/orders.controller.ts
import {
  ConflictException,
  Controller,
  HttpCode,
  NotFoundException,
  Param,
  Post,
} from '@nestjs/common';
import { OrderNotFoundError, PayOrderUseCase } from '../application/pay-order.use-case';
import { OrderAlreadyPaidError } from '../domain/order';

@Controller('orders')
export class OrdersController {
  constructor(private readonly payOrder: PayOrderUseCase) {}

  @Post(':id/pay')
  @HttpCode(200)
  async pay(@Param('id') id: string) {
    try {
      return await this.payOrder.execute(id);
    } catch (error) {
      // Só aqui o erro do negócio vira status HTTP
      if (error instanceof OrderNotFoundError) {
        throw new NotFoundException(error.message);
      }
      if (error instanceof OrderAlreadyPaidError) {
        throw new ConflictException(error.message);
      }
      throw error;
    }
  }
}
```

```ts orders.module.ts
import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { PayOrderUseCase } from './application/pay-order.use-case';
import { OrdersRepository } from './application/ports';
import { OrderRow } from './infrastructure/order.row';
import { TypeOrmOrdersRepository } from './infrastructure/typeorm-orders.repository';
import { OrdersController } from './transport/orders.controller';

@Module({
  imports: [TypeOrmModule.forFeature([OrderRow])],
  controllers: [OrdersController],
  providers: [
    // O contrato de um lado, a tecnologia do outro
    { provide: OrdersRepository, useClass: TypeOrmOrdersRepository },
    {
      provide: PayOrderUseCase,
      inject: [OrdersRepository],
      useFactory: (orders: OrdersRepository) => new PayOrderUseCase(orders),
    },
  ],
})
export class OrdersModule {}
```

O module é o único que conhece os dois lados. O ganho aparece no teste: o caso de uso roda com um repositório em memória, sem Nest e sem banco.

## Boundaries: a fronteira entre módulos

Camadas separam **técnica de regra**. Boundaries separam **um assunto do outro**, como pedidos e estoque.

- **Entrada única:** o módulo exporta um service, e não o repositório.
- **Dono do dado:** ninguém lê a tabela do vizinho. Pede ao módulo dele.
- **Conversa explícita:** uma chamada ou um [evento](/conceitos/eventos-de-dominio-no-nestjs), nunca um `import` de dentro da pasta alheia.

Peça para o ESLint vigiar, porque a revisão cansa:

```js eslint.config.mjs
export default [
  {
    files: ['src/**/domain/**/*.ts'],
    rules: {
      'no-restricted-imports': [
        'error',
        { patterns: ['@nestjs/*', 'typeorm', '**/infrastructure/**', '**/transport/**'] },
      ],
    },
  },
];
```

## Quando vale a pena

> [!sim] Vale quando
>
> - Há regras de verdade, que mudam por motivos do negócio.
> - A integração pode ser trocada.
> - O sistema vai viver anos.

> [!nao] Não vale quando
>
> - É um cadastro simples. O service com o repositório do ORM basta.
> - O “domínio” é só um objeto com getters.

É a mesma ideia da [arquitetura hexagonal](/conceitos/introducao-a-arquitetura-hexagonal), com outros nomes para as peças.

## Erros comuns

### 1. A entidade do ORM no domínio

Um `@Column()` na classe já liga a regra ao TypeORM. Se você decidiu aceitar isso, tudo bem, mas saiba que decidiu.

### 2. Interface para tudo

Contrato existe onde há **fronteira**: banco, API, fila. Uma interface para cada service só dobra os arquivos.

### 3. Regra no controller

O mesmo caso de uso precisa rodar pela API, por uma fila e por um cron.
