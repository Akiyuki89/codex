> [!definicao]
>
> É garantir que um objeto do negócio **nunca exista em estado inválido**, não importa quem o criou: uma rota, uma fila ou um script.

> [!analogia] O porteiro e o cofre
>
> O DTO é o porteiro: confere quem entra pela porta da frente. O domínio é o cofre: continua fechado mesmo se alguém entrar pela janela.

## DTO ou domínio?

| | DTO | Domínio |
| --- | --- | --- |
| **Pergunta** | O formato está certo? | A regra do negócio permite? |
| **Exemplo** | `quantity` é um número inteiro | Não se altera um pedido já pago |
| **Protege** | A borda HTTP | O sistema inteiro |
| **Depende de** | `class-validator` e Nest | Só TypeScript |

Você precisa dos dois. O DTO responde rápido a quem errou o formato, e o domínio garante a regra.

## Value Objects

Um **VO** é um valor com regras. Ele se valida ao nascer e não muda depois. Dois VOs com o mesmo valor são iguais.

```ts domain.error.ts
export class DomainError extends Error {
  constructor(
    readonly code: string,
    message: string,
  ) {
    super(message);
  }
}
```

```ts email.vo.ts
import { DomainError } from './domain.error';

export class Email {
  // Construtor privado: só dá para criar pelo create
  private constructor(readonly value: string) {}

  static create(input: string): Email {
    const value = input.trim().toLowerCase();

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) {
      throw new DomainError('INVALID_EMAIL', 'E-mail inválido.');
    }

    return new Email(value);
  }

  equals(other: Email): boolean {
    return this.value === other.value;
  }
}
```

```ts money.vo.ts
import { DomainError } from './domain.error';

export class Money {
  private constructor(readonly cents: number) {}

  static fromCents(cents: number): Money {
    if (!Number.isSafeInteger(cents) || cents < 0) {
      throw new DomainError('INVALID_MONEY', 'O valor deve ser em centavos, sem negativo.');
    }

    return new Money(cents);
  }

  add(other: Money): Money {
    return Money.fromCents(this.cents + other.cents);
  }

  times(quantity: number): Money {
    return Money.fromCents(this.cents * quantity);
  }
}
```

> [!sim] O ganho
>
> Uma função que recebe `Email` não precisa validar de novo. Se o objeto existe, ele é válido.

> [!nao] Sem VO
>
> `sendWelcome(email: string)` aceita qualquer texto. A validação se repete, ou é esquecida, em cada lugar.

## Invariants

**Invariante** é uma regra que vale o tempo todo. Quem a protege é a própria entidade, por métodos, sem deixar ninguém mexer direto nos campos.

```ts order.ts
import { DomainError } from './domain.error';
import { Money } from './money.vo';

const MAX_ITEMS = 50;

interface Item {
  readonly productId: number;
  readonly price: Money;
  readonly quantity: number;
}

export class Order {
  private readonly items: Item[] = [];
  private status: 'open' | 'paid' = 'open';

  get total(): Money {
    return this.items.reduce(
      (sum, item) => sum.add(item.price.times(item.quantity)),
      Money.fromCents(0),
    );
  }

  addItem(item: Item): void {
    if (this.status === 'paid') {
      throw new DomainError('ORDER_ALREADY_PAID', 'O pedido já foi pago.');
    }
    if (!Number.isInteger(item.quantity) || item.quantity < 1) {
      throw new DomainError('INVALID_QUANTITY', 'A quantidade mínima é 1.');
    }
    if (this.items.length >= MAX_ITEMS) {
      throw new DomainError('TOO_MANY_ITEMS', `O limite é de ${MAX_ITEMS} itens.`);
    }

    this.items.push(item);
  }

  pay(): void {
    if (this.items.length === 0) {
      throw new DomainError('EMPTY_ORDER', 'Um pedido vazio não pode ser pago.');
    }
    if (this.status === 'paid') {
      throw new DomainError('ORDER_ALREADY_PAID', 'O pedido já foi pago.');
    }

    this.status = 'paid';
  }
}
```

Não existe `order.status = 'paid'` de fora. O único caminho é `pay()`, e ele confere as regras.

## Quem garante o quê

```fluxo
DTO confere o formato
VO cria valores válidos
Entidade protege as regras
Banco garante a unicidade
```

> [!atencao] Algumas regras precisam do banco
>
> “E-mail não pode repetir” depende dos outros registros. Consultar antes não basta: duas requisições ao mesmo tempo passam as duas. Quem garante é o índice `UNIQUE`.

## Teste sem Nest e sem banco

Como o domínio é só TypeScript, o teste é direto:

```ts order.spec.ts
import { describe, expect, it } from 'vitest';
import { Money } from './money.vo';
import { Order } from './order';

describe('Order', () => {
  it('não aceita itens depois do pagamento', () => {
    const order = new Order();
    const item = { productId: 1, price: Money.fromCents(500), quantity: 2 };

    order.addItem(item);
    order.pay();

    expect(order.total.cents).toBe(1000);
    expect(() => order.addItem(item)).toThrow('já foi pago');
  });
});
```

## Erros comuns

### 1. Setter para tudo

Com `setStatus()` público, qualquer código pula a regra. Dê nome às ações: `pay()`, `cancel()`.

### 2. Decorators do Nest no domínio

A regra passa a depender do framework. Lance um erro próprio e traduza na borda.

### 3. VO para cada campo

Crie quando houver regra ou risco de confusão. Um campo de observação pode ser só `string`.

### 4. Validar só no service

Outro service esquece, e o estado inválido entra.

## Quando usar

Em regras que custam caro se falharem: dinheiro, estoque, status, permissão. Em um cadastro simples, DTO e regras do banco costumam bastar. Para se aprofundar, veja [DDD](/conceitos/conceitos-do-ddd).
