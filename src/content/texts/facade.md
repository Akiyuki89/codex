## Definição

> [!definicao]
>
> O **Facade** (Fachada) é um padrão que cria uma “frente de loja” simples e amigável para esconder um conjunto de sistemas ou códigos supercomplexos que trabalham nos bastidores.

> [!analogia] A analogia do botão “Modo Cinema” na casa inteligente
>
> Imagine que você quer assistir a um filme no seu home theater. Sem um sistema inteligente, você teria que fazer uma sequência chata de passos manuais: ligar a TV, ligar o aparelho de som, mudar o cabo para a entrada HDMI 2, baixar as persianas da sala, apagar a luz principal e ligar a fita de LED.
>
> O padrão Facade seria um único botão no seu celular chamado “Modo Cinema”. Você interage apenas com essa fachada simples (o botão). Nos bastidores, é o sistema do botão que sabe conversar com a TV, com o som, com as luzes e com a persiana na ordem exata. Você só precisou dar um comando.

---

Na programação, imagine que, para “Finalizar um Pedido” em um e-commerce, o seu código precise passar por tudo isto:

1. Conferir o estoque.
2. Validar o limite na API do cartão de crédito.
3. Gerar a nota fiscal no sistema da Sefaz.
4. Disparar um e-mail.

Em vez de deixar o botão do aplicativo fazer essa orquestração complexa (e ter que conhecer todos esses sistemas), você cria uma classe `PedidoFacade` com um único comando `finalizarCompra()`. O aplicativo chama apenas esse comando simples, e a Fachada assume a responsabilidade de lidar com toda a bagunça interna.

> [!sim] Por que ele é útil?
>
> - **Reduz a bagunça (desacoplamento):** o código de quem está *usando* o sistema não precisa conhecer as dezenas de classes, bibliotecas e regras complexas que existem lá dentro.
> - **Facilita a vida do programador:** transforma uma sequência exaustiva de 10 chamadas difíceis de configurar em uma única chamada limpa, como um painel de controle com poucos botões.
> - **Isola as mudanças:** se amanhã a empresa trocar o fornecedor do sistema de e-mails ou a API de pagamento, você só altera o código por trás da Fachada. O resto do aplicativo (que só aperta o botão `finalizarCompra()`) nem fica sabendo da alteração e continua funcionando perfeitamente.

## Código de exemplo

O **Facade** cria uma interface simples para esconder a complexidade e a ordem de execução de vários serviços.

Sem ela, o cliente precisa conhecer estoque, pagamento, entrega e notificação. Porque aparentemente todo controller merece virar um maestro de microsserviços.

- **Subsistemas:** `subsystems.ts`
- **Facade:** `checkout.facade.ts`
- **Cliente:** `order.controller.ts`
- **Módulo:** `order.module.ts`

```ts subsystems.ts
import { Injectable } from '@nestjs/common';

@Injectable()
export class InventoryService {
  async reserve(items: string[]): Promise<void> {
    console.log('Estoque reservado:', items);
  }
}

@Injectable()
export class PaymentService {
  async charge(card: string, amount: number): Promise<void> {
    console.log(`Pagamento de R$ ${amount} realizado`);
  }
}

@Injectable()
export class ShippingService {
  async schedule(address: string): Promise<void> {
    console.log('Entrega agendada:', address);
  }
}

@Injectable()
export class NotificationService {
  async sendEmail(email: string): Promise<void> {
    console.log('Confirmação enviada para:', email);
  }
}
```

```ts checkout.facade.ts
import { Injectable } from '@nestjs/common';
import {
  InventoryService,
  NotificationService,
  PaymentService,
  ShippingService,
} from './subsystems';

export type CheckoutInput = {
  items: string[];
  card: string;
  amount: number;
  address: string;
  email: string;
};

@Injectable()
export class CheckoutFacade {
  constructor(
    private readonly inventory: InventoryService,
    private readonly payment: PaymentService,
    private readonly shipping: ShippingService,
    private readonly notification: NotificationService,
  ) {}

  async checkout(input: CheckoutInput): Promise<void> {
    await this.inventory.reserve(input.items);
    await this.payment.charge(input.card, input.amount);
    await this.shipping.schedule(input.address);
    await this.notification.sendEmail(input.email);
  }
}
```

```ts order.controller.ts
import { Body, Controller, Post } from '@nestjs/common';
import { CheckoutFacade, type CheckoutInput } from './checkout.facade';

@Controller('orders')
export class OrderController {
  constructor(
    private readonly checkoutFacade: CheckoutFacade,
  ) {}

  @Post('checkout')
  async checkout(@Body() input: CheckoutInput) {
    await this.checkoutFacade.checkout(input);

    return { success: true };
  }
}
```

```ts order.module.ts
import { Module } from '@nestjs/common';
import { CheckoutFacade } from './checkout.facade';
import { OrderController } from './order.controller';
import {
  InventoryService,
  NotificationService,
  PaymentService,
  ShippingService,
} from './subsystems';

@Module({
  controllers: [OrderController],
  providers: [
    InventoryService,
    PaymentService,
    ShippingService,
    NotificationService,
    CheckoutFacade,
  ],
})
export class OrderModule {}
```


### A essência do Facade

```ts
await checkoutFacade.checkout(input);
```

O cliente conhece apenas a `CheckoutFacade`. Ela esconde os subsistemas e controla a ordem correta do fluxo.

## Animação de exemplo

```animacao
facade
```
