## Definição

> [!definicao]
>
> O **Observer** (Observador) é um padrão de comunicação de mão única em que um objeto central (o “assunto”) avisa automaticamente uma lista de outros objetos interessados (os “observadores”) sempre que o seu estado muda ou algo importante acontece.

> [!analogia] A analogia do canal do YouTube
>
> Imagine que você gosta muito do conteúdo de um canal. Em vez de entrar na página dele a cada cinco minutos (atualizando a tela compulsivamente) para ver se tem vídeo novo, você simplesmente clica em “Inscrever-se” e ativa o sininho.
>
> O canal de vídeo é o objeto principal. Você e os milhares de inscritos são os Observadores. Quando o criador lança um vídeo, a plataforma dispara uma notificação de uma vez só para todos os inscritos. Você não precisou ficar perguntando; a informação chegou até você no exato momento em que o evento aconteceu.

---

Na programação, isso evita o terrível problema de *polling* (quando um pedaço de código fica preso em um loop, perguntando ao sistema: “já acabou? e agora, já atualizou?”). Em vez disso, você tem funções, telas ou microsserviços que se “inscrevem” para escutar um evento.

Quando uma compra é confirmada, o sistema central apenas grita “Compra finalizada!”, e todos os inscritos reagem imediatamente, fazendo o seu trabalho:

```ramos
Compra finalizada!
dar baixa no estoque
disparar o recibo por e-mail
gerar logs de rastreamento
```

O sistema central não precisa rastrear e comandar cada um deles individualmente.

> [!sim] Por que ele é útil?
>
> - **Fim do engessamento (desacoplamento):** o objeto que gera a informação não precisa saber quem são, quantos são ou como funcionam os objetos que estão escutando. Ele só precisa manter uma lista genérica de inscritos e disparar o aviso.
> - **Assinaturas dinâmicas:** você pode inscrever (adicionar) ou desinscrever (remover) observadores livremente enquanto o programa está rodando, sem precisar parar o servidor ou alterar o código original de quem gera o evento.
> - **Reatividade pura:** é o motor invisível por trás de quase todo sistema moderno [orientado a eventos](/conceitos/arquitetura-orientada-a-eventos). Se você altera o tema do seu celular de claro para escuro, o padrão Observer garante que todos os aplicativos abertos mudem de cor sozinhos e instantaneamente, pois todos eles estavam “observando” aquela configuração.

## Código de exemplo

O **Observer** permite que um objeto publique mudanças para vários interessados, sem conhecer implementações concretas.

- **Contrato dos observadores:** `order-observer.ts`
- **Observadores concretos:** `observers.ts`
- **Subject:** `order.service.ts`
- **Registro dos observadores:** `order-observer.registry.ts`
- **Módulo:** `order.module.ts`

```ts order-observer.ts
export type OrderEvent = {
  orderId: number;
  status: string;
};

export interface OrderObserver {
  update(event: OrderEvent): Promise<void>;
}
```

```ts observers.ts
import { Injectable } from '@nestjs/common';
import { type OrderEvent, type OrderObserver } from './order-observer';

@Injectable()
export class EmailObserver implements OrderObserver {
  async update(event: OrderEvent): Promise<void> {
    console.log(`E-mail: pedido ${event.orderId} está ${event.status}`);
  }
}

@Injectable()
export class StockObserver implements OrderObserver {
  async update(event: OrderEvent): Promise<void> {
    console.log(`Estoque atualizado para o pedido ${event.orderId}`);
  }
}

@Injectable()
export class AnalyticsObserver implements OrderObserver {
  async update(event: OrderEvent): Promise<void> {
    console.log(`Evento registrado: ${event.status}`);
  }
}
```

```ts order.service.ts
import { Injectable } from '@nestjs/common';
import { type OrderEvent, type OrderObserver } from './order-observer';

@Injectable()
export class OrderService {
  private readonly observers: OrderObserver[] = [];

  subscribe(observer: OrderObserver): void {
    this.observers.push(observer);
  }

  unsubscribe(observer: OrderObserver): void {
    const index = this.observers.indexOf(observer);

    if (index >= 0) {
      this.observers.splice(index, 1);
    }
  }

  async changeStatus(
    orderId: number,
    status: string,
  ): Promise<void> {
    await this.notify({ orderId, status });
  }

  private async notify(event: OrderEvent): Promise<void> {
    await Promise.all(
      this.observers.map(observer => observer.update(event)),
    );
  }
}
```

```ts order-observer.registry.ts
import { Injectable, OnModuleInit } from '@nestjs/common';
import { AnalyticsObserver, EmailObserver, StockObserver } from './observers';
import { OrderService } from './order.service';

@Injectable()
export class OrderObserverRegistry implements OnModuleInit {
  constructor(
    private readonly orders: OrderService,
    private readonly email: EmailObserver,
    private readonly stock: StockObserver,
    private readonly analytics: AnalyticsObserver,
  ) {}

  onModuleInit(): void {
    this.orders.subscribe(this.email);
    this.orders.subscribe(this.stock);
    this.orders.subscribe(this.analytics);
  }
}
```

```ts order.module.ts
import { Module } from '@nestjs/common';
import { AnalyticsObserver, EmailObserver, StockObserver } from './observers';
import { OrderObserverRegistry } from './order-observer.registry';
import { OrderService } from './order.service';

@Module({
  providers: [
    OrderService,
    EmailObserver,
    StockObserver,
    AnalyticsObserver,
    OrderObserverRegistry,
  ],
  exports: [OrderService],
})
export class OrderModule {}
```


### Cliente

```ts
await orderService.changeStatus(42, 'payment-approved');
```

> [!atencao] Se um observador falhar
>
> O `Promise.all` avisa todos os inscritos, mas basta um deles falhar para o `changeStatus()` falhar também. Se um e-mail fora do ar não puder derrubar a mudança do pedido, use `Promise.allSettled` e registre os erros.

### A essência do Observer

```ts
subject.subscribe(observer);

await subject.notify(event);
```

O `OrderService` conhece apenas `OrderObserver`. Cada inscrito reage ao evento de forma independente, sem aquele belo acoplamento em que o serviço de pedido chama e-mail, estoque e analytics diretamente.

## Animação de exemplo

```animacao
observer
```
