## Definição

> [!definicao]
>
> O **Strategy** (Estratégia) é um padrão que permite criar um conjunto de diferentes formas (algoritmos ou lógicas) de realizar uma mesma tarefa, isolar cada uma delas em seu próprio espaço e deixar o sistema trocar qual delas usar livremente enquanto o programa está rodando.

> [!analogia] A analogia do GPS e a viagem ao aeroporto
>
> Imagine que você precisa ir da sua casa até o aeroporto. O seu objetivo final é sempre o mesmo: chegar lá. No entanto, a *estratégia* para fazer isso vai mudar dependendo das suas restrições. Se você está muito atrasado, escolhe a estratégia “Táxi”. Se quer economizar, escolhe “Ônibus”. Se o aeroporto é perto e você não tem bagagem, escolhe “Bicicleta”.
>
> O mapa (o sistema principal) não muda e não precisa ser refeito do zero para cada meio de transporte. Ele apenas pega a estratégia que você ativou naquele exato momento e a utiliza para traçar a rota correspondente.

---

Na programação, o exemplo mais clássico é o sistema de pagamentos de um e-commerce.

> [!nao] Sem o Strategy
>
> O seu código principal vira uma bagunça cheia de verificações:
>
> - se for Pix, calcula o desconto X;
> - se for cartão de crédito, chama a API Y;
> - se for boleto, gera o código de barras Z.

> [!sim] Com o Strategy
>
> Você arranca toda essa matemática de dentro do código principal e cria pequenas “Estratégias de Pagamento” independentes.

---

O botão de finalizar compra fica limpo e simples: ele apenas entrega o valor final e diz: “Ei, estratégia que o usuário clicou na tela agora mesmo, processe essa cobrança!”. Ele não faz ideia de como a matemática ou a conexão com o banco acontecem nos bastidores.

> [!sim] Por que ele é útil?
>
> - **Morte aos `if` gigantes:** elimina as famosas listas infinitas de `if/else` ou `switch` que poluem os arquivos e tornam a manutenção um pesadelo.
> - **Blindagem contra bugs ([Open/Closed](/conceitos/solid#open-closed-principle)):** se a sua empresa decidir aceitar pagamentos em criptomoeda amanhã, você não precisa alterar e arriscar quebrar o código de pagamento por cartão que já funciona perfeitamente. Você apenas cria a nova `EstrategiaCripto` e a conecta ao menu.
> - **Troca instantânea:** permite plugar e desplugar lógicas complexas “a quente”. O comportamento da tela inteira pode mudar em um milissegundo com base em um clique do usuário, sem precisar recarregar a aplicação.

## Código de exemplo

O **Strategy** encapsula algoritmos intercambiáveis e permite escolher um deles em runtime, sem transformar o checkout num cemitério de `if/else`.

- **Contrato:** `payment-strategy.ts`
- **Estratégias concretas:** `strategies.ts`
- **Contexto:** `checkout.service.ts`
- **Módulo:** `checkout.module.ts`
- **Cliente:** `checkout.controller.ts`

```ts payment-strategy.ts
export interface PaymentStrategy {
  calculate(total: number): number;
}

export const PAYMENT_STRATEGIES = Symbol('PAYMENT_STRATEGIES');
```

```ts strategies.ts
import { Injectable } from '@nestjs/common';
import { PaymentStrategy } from './payment-strategy';

@Injectable()
export class PixStrategy implements PaymentStrategy {
  calculate(total: number): number {
    return total * 0.9;
  }
}

@Injectable()
export class CardStrategy implements PaymentStrategy {
  calculate(total: number): number {
    return total;
  }
}
```

```ts checkout.service.ts
import { BadRequestException, Inject, Injectable } from '@nestjs/common';
import { PAYMENT_STRATEGIES, type PaymentStrategy } from './payment-strategy';

@Injectable()
export class CheckoutService {
  constructor(
    @Inject(PAYMENT_STRATEGIES)
    private readonly strategies: Map<string, PaymentStrategy>,
  ) {}

  finalizar(method: string, total: number): number {
    const strategy = this.strategies.get(method);

    if (!strategy) {
      throw new BadRequestException('Método inválido');
    }

    return strategy.calculate(total);
  }
}
```

```ts checkout.module.ts
import { Module } from '@nestjs/common';
import { CheckoutController } from './checkout.controller';
import { CheckoutService } from './checkout.service';
import { PAYMENT_STRATEGIES, PaymentStrategy } from './payment-strategy';
import { CardStrategy, PixStrategy } from './strategies';

@Module({
  controllers: [CheckoutController],
  providers: [
    PixStrategy,
    CardStrategy,
    {
      provide: PAYMENT_STRATEGIES,
      inject: [PixStrategy, CardStrategy],
      useFactory: (
        pix: PixStrategy,
        card: CardStrategy,
      ) =>
        new Map<string, PaymentStrategy>([
          ['pix', pix],
          ['cartao', card],
        ]),
    },
    CheckoutService,
  ],
})
export class CheckoutModule {}
```

```ts checkout.controller.ts
import { Body, Controller, Post } from '@nestjs/common';
import { CheckoutService } from './checkout.service';

@Controller('checkout')
export class CheckoutController {
  constructor(
    private readonly checkout: CheckoutService,
  ) {}

  @Post()
  finalizar(@Body() body: { method: string; total: number }) {
    return {
      total: this.checkout.finalizar(body.method, body.total),
    };
  }
}
```


### A essência do Strategy

```ts
const strategy = strategies.get(method);

return strategy.calculate(total);
```

O `CheckoutService` não implementa as regras de Pix ou cartão. Ele apenas escolhe uma estratégia e delega o cálculo.

## Animação de exemplo

```animacao
strategy
```
