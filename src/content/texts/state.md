## Definição

> [!definicao]
>
> O **State** (Estado) é um padrão que permite que um objeto mude completamente o seu comportamento (a forma como reage aos comandos) dependendo da situação interna ou da fase em que ele se encontra naquele momento.

> [!analogia] A analogia do botão de cancelar no e-commerce
>
> Imagine que você abre o seu aplicativo de compras e clica no botão “Cancelar Pedido”. O que acontece a seguir? A resposta é: depende do *estado* em que o pedido está.
>
> É exatamente o mesmo botão sendo apertado na mesma tela, mas a ação executada por trás dele muda radicalmente dependendo da fase atual do processo.

---

- **Aguardando pagamento:** apertar o botão simplesmente anula a reserva do item.
- **Pago e em separação:** o botão cancela o pedido e aciona o estorno automático no seu cartão de crédito.
- **Enviado:** o botão muda de comportamento. Em vez de cancelar, ele exibe um aviso: “O produto já está na transportadora, por favor recuse a entrega quando o carteiro chegar”.

Na programação, quando um objeto tem um comportamento que muda dependendo do seu status, a tendência natural é criar um código cheio de verificações repetidas (se o status for pago, faça X; se o status for enviado, faça Y).

Com o padrão State, você arranca esses `if` gigantescos do código principal e cria pequenas classes independentes para representar cada situação (ex.: `EstadoPendente`, `EstadoPago`, `EstadoEnviado`). O objeto principal apenas delega a execução do comando para o Estado que estiver ativo naquele milissegundo. Quando o cenário muda, o objeto principal simplesmente descarta o estado antigo e “veste” a classe do estado novo.

> [!sim] Por que ele é útil?
>
> - **Limpeza e foco:** elimina as condicionais gigantes e complexas que verificam o status das coisas o tempo todo em dezenas de arquivos diferentes.
> - **Transições controladas:** cada “Estado” dita as suas próprias regras e sabe para onde pode ir a seguir. O `EstadoPago` sabe que pode fazer a transição para `EstadoEnviado`, mas possui bloqueios internos impedindo que o sistema enlouqueça e volte acidentalmente para `EstadoPendente`.
> - **Segurança ao expandir:** se amanhã a loja criar uma fase nova chamada “Em Rota de Entrega Local”, você cria uma classe isolada para esse novo estado e ajusta apenas a transição que leva até ele. Você não precisa arriscar quebrar o código dos outros estados, que já funcionam perfeitamente.

## Código de exemplo

O **State** altera o comportamento do objeto conforme seu estado interno, sem criar um `switch` gigantesco que ninguém quer manter.

- **Contrato do estado:** `order-state.ts`
- **Contexto:** `order.ts`
- **Estados concretos:** `created.state.ts`, `paid.state.ts` e `final.states.ts`
- **Serviço NestJS:** `order.service.ts`
- **Módulo:** `order.module.ts`

```ts order-state.ts
import type { Order } from './order';

export interface OrderState {
  name: string;

  pay(order: Order): void;
  ship(order: Order): void;
  cancel(order: Order): void;
}
```

```ts order.ts
import type { OrderState } from './order-state';

export class Order {
  constructor(private state: OrderState) {}

  setState(state: OrderState): void {
    this.state = state;
  }

  getStatus(): string {
    return this.state.name;
  }

  pay(): void {
    this.state.pay(this);
  }

  ship(): void {
    this.state.ship(this);
  }

  cancel(): void {
    this.state.cancel(this);
  }
}
```

```ts created.state.ts
import { BadRequestException, Injectable } from '@nestjs/common';
import { CancelledState } from './final.states';
import type { Order } from './order';
import type { OrderState } from './order-state';
import { PaidState } from './paid.state';

@Injectable()
export class CreatedState implements OrderState {
  name = 'created';

  constructor(
    private readonly paid: PaidState,
    private readonly cancelled: CancelledState,
  ) {}

  pay(order: Order): void {
    order.setState(this.paid);
  }

  ship(): void {
    throw new BadRequestException('Pedido ainda não foi pago');
  }

  cancel(order: Order): void {
    order.setState(this.cancelled);
  }
}
```

```ts paid.state.ts
import { BadRequestException, Injectable } from '@nestjs/common';
import { CancelledState, ShippedState } from './final.states';
import type { Order } from './order';
import type { OrderState } from './order-state';

@Injectable()
export class PaidState implements OrderState {
  name = 'paid';

  constructor(
    private readonly shipped: ShippedState,
    private readonly cancelled: CancelledState,
  ) {}

  pay(): void {
    throw new BadRequestException('Pedido já foi pago');
  }

  ship(order: Order): void {
    order.setState(this.shipped);
  }

  cancel(order: Order): void {
    order.setState(this.cancelled);
  }
}
```

```ts final.states.ts
import { BadRequestException, Injectable } from '@nestjs/common';
import type { OrderState } from './order-state';

@Injectable()
export class ShippedState implements OrderState {
  name = 'shipped';

  pay(): void {
    throw new BadRequestException('Pedido já foi pago');
  }

  ship(): void {
    throw new BadRequestException('Pedido já foi enviado');
  }

  cancel(): void {
    throw new BadRequestException('Pedido enviado não pode ser cancelado');
  }
}

@Injectable()
export class CancelledState implements OrderState {
  name = 'cancelled';

  pay(): void {
    throw new BadRequestException('Pedido cancelado');
  }

  ship(): void {
    throw new BadRequestException('Pedido cancelado');
  }

  cancel(): void {
    throw new BadRequestException('Pedido já está cancelado');
  }
}
```

```ts order.service.ts
import { Injectable } from '@nestjs/common';
import { CreatedState } from './created.state';
import { Order } from './order';

@Injectable()
export class OrderService {
  private readonly orders = new Map<number, Order>();

  constructor(private readonly createdState: CreatedState) {}

  create(id: number): Order {
    const order = new Order(this.createdState);

    this.orders.set(id, order);

    return order;
  }
}
```

```ts order.module.ts
import { Module } from '@nestjs/common';
import { CreatedState } from './created.state';
import { CancelledState, ShippedState } from './final.states';
import { OrderService } from './order.service';
import { PaidState } from './paid.state';

@Module({
  providers: [
    OrderService,
    CreatedState,
    PaidState,
    ShippedState,
    CancelledState,
  ],
})
export class OrderModule {}
```


### A essência do State

```ts
order.pay();
order.ship();
order.cancel(); // erro: pedido enviado não pode ser cancelado
```

A chamada permanece igual, mas o comportamento depende do estado atual. Criado e Pago são os dois estados que ainda têm para onde ir:

```ramos
Criado
Pago
Cancelado
```

```ramos
Pago
Enviado
Cancelado
```

Cada estado controla suas próprias regras e transições. O `Order` apenas delega, em vez de carregar um desfile de condicionais.

## Animação de exemplo

```animacao
state
```
