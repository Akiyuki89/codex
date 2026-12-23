> [!definicao]
>
> **Teste unitário** verifica **uma regra**, isolada do banco, da rede e do relógio. Ele roda em milissegundos, e por isso você roda a toda hora.

> [!analogia] Provar o molho
>
> O cozinheiro prova o molho antes de montar o prato. Se só descobrir o sal na mesa, vai refazer tudo.

## O que merece um teste unitário

| Merece | Não merece |
| --- | --- |
| Cálculo, prazo, limite, permissão | Um método que só chama o repositório |
| Um `if` que envolve dinheiro | O que o TypeScript já garante |
| O defeito que você acabou de corrigir | O próprio framework |

```animacao
teste-que-so-testa-o-mock
```

## Na prática

A regra: só dá para estornar um pedido pago, até sete dias depois.

```ts refund-order.ts
import { ConflictException, Injectable, NotFoundException } from '@nestjs/common';

export interface Order {
  id: string;
  status: 'open' | 'paid' | 'refunded';
  paidAt: Date | null;
  total: number;
}

// As fronteiras: o que é externo entra por aqui
export abstract class OrdersRepository {
  abstract findById(id: string): Promise<Order | null>;
  abstract save(order: Order): Promise<void>;
}
export abstract class PaymentGateway {
  abstract refund(orderId: string, amount: number): Promise<void>;
}
export abstract class Clock {
  abstract now(): Date;
}

const LIMIT_MS = 7 * 24 * 60 * 60 * 1_000;

@Injectable()
export class RefundOrder {
  constructor(
    private readonly orders: OrdersRepository,
    private readonly payments: PaymentGateway,
    private readonly clock: Clock,
  ) {}

  async execute(id: string) {
    const order = await this.orders.findById(id);
    if (!order) throw new NotFoundException();
    if (order.status !== 'paid' || !order.paidAt) {
      throw new ConflictException('Só um pedido pago pode ser estornado');
    }
    if (this.clock.now().getTime() - order.paidAt.getTime() > LIMIT_MS) {
      throw new ConflictException('O prazo de sete dias acabou');
    }

    await this.payments.refund(order.id, order.total);
    await this.orders.save({ ...order, status: 'refunded' });
  }
}
```

```ts refund-order.spec.ts
import { beforeEach, describe, expect, it, vi } from 'vitest';
import {
  type Order,
  type OrdersRepository,
  type PaymentGateway,
  RefundOrder,
} from './refund-order';

const PAID_AT = new Date('2026-01-10T12:00:00Z');

// Válido por padrão. Cada teste muda só o que interessa a ele
const buildOrder = (overrides: Partial<Order> = {}): Order => ({
  id: 'order-1',
  status: 'paid',
  paidAt: PAID_AT,
  total: 5_000,
  ...overrides,
});

// Um repositório de mentira, que se comporta como um de verdade
class InMemoryOrders implements OrdersRepository {
  readonly items = new Map<string, Order>();

  async findById(id: string) {
    return this.items.get(id) ?? null;
  }
  async save(order: Order) {
    this.items.set(order.id, order);
  }
}

describe('RefundOrder', () => {
  const orders = new InMemoryOrders();
  const refund = vi.fn<PaymentGateway['refund']>();
  let now = PAID_AT;
  const useCase = new RefundOrder(orders, { refund }, { now: () => now });

  beforeEach(() => {
    orders.items.clear();
    refund.mockReset().mockResolvedValue(undefined);
    now = PAID_AT;
  });

  it('estorna no último instante do prazo', async () => {
    await orders.save(buildOrder());
    now = new Date('2026-01-17T12:00:00Z');

    await useCase.execute('order-1');

    expect(refund).toHaveBeenCalledWith('order-1', 5_000);
    expect(orders.items.get('order-1')?.status).toBe('refunded');
  });

  it('recusa um milissegundo depois', async () => {
    await orders.save(buildOrder());
    now = new Date('2026-01-17T12:00:00.001Z');

    await expect(useCase.execute('order-1')).rejects.toThrow('sete dias');
    expect(refund).not.toHaveBeenCalled();
  });

  it.each(['open', 'refunded'] as const)('recusa um pedido %s', async (status) => {
    await orders.save(buildOrder({ status }));

    await expect(useCase.execute('order-1')).rejects.toThrow('pedido pago');
  });

  it('não marca como estornado se o provedor falhar', async () => {
    await orders.save(buildOrder());
    refund.mockRejectedValue(new Error('fora do ar'));

    await expect(useCase.execute('order-1')).rejects.toThrow('fora do ar');
    expect(orders.items.get('order-1')?.status).toBe('paid');
  });
});
```

Repare que o Nest nem apareceu. O use case é uma classe: `new` resolve. E o **relógio injetado** deixa testar o prazo sem esperar sete dias.

## Quando usar o TestingModule

Quando a dúvida é sobre a **montagem**: os providers se encontram? O token está certo?

```ts refund.module.spec.ts
import { Test } from '@nestjs/testing';
import { expect, it, vi } from 'vitest';
import { PaymentGateway, RefundOrder } from './refund-order';
import { RefundModule } from './refund.module';

it('monta o módulo com um pagamento de mentira', async () => {
  const moduleRef = await Test.createTestingModule({ imports: [RefundModule] })
    .overrideProvider(PaymentGateway)
    .useValue({ refund: vi.fn() })
    .compile();

  expect(moduleRef.get(RefundOrder)).toBeInstanceOf(RefundOrder);
});
```

## Mock, só na fronteira

> [!nao] Mock de tudo
>
> O teste repete o código, linha por linha. Você muda a implementação sem mudar o resultado, e dez testes quebram.

> [!sim] Mock do que é de fora
>
> Pagamento, e-mail, relógio. O resto roda de verdade, e o teste verifica o **resultado**.

## Jest ou Vitest?

A API é quase a mesma. Onde o exemplo diz `vi.fn()`, no Jest é `jest.fn()`.

| | Jest | Vitest |
| --- | --- | --- |
| **No Nest 12** | Exige Node 24.9 ou mais novo | É o padrão em projetos novos |
| **Escolha se** | O projeto já usa | Está começando |

O `@nestjs/testing` funciona com os dois. Não migre só por migrar.

## Erros comuns

### 1. O relógio de verdade

Um teste com `new Date()` passa hoje e falha no dia 31. Injete o relógio. O mesmo vale para UUID e números aleatórios.

### 2. Teste que depende do anterior

Cada um cria o que precisa. Se a ordem importa, um deles está mentindo.

### 3. Só o caminho feliz

Os defeitos moram na borda: zero, vazio, o último dia, um a mais que o limite.
