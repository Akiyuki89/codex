## Definição

> [!definicao]
>
> O **Adapter** (Adaptador) é um padrão que atua como um tradutor ou intermediário. Ele permite que duas partes do sistema que têm “formatos” ou “interfaces” incompatíveis consigam trabalhar juntas, sem que você precise reescrever o código de nenhuma delas.

> [!analogia] A analogia da tomada na viagem internacional
>
> Imagine que você viajou do Brasil para os Estados Unidos. O seu notebook tem o plugue padrão de três pinos redondos, mas a tomada na parede do hotel só aceita dois pinos chatos. A energia está ali na parede e o seu notebook precisa dela, mas as peças físicas não se encaixam.
>
> Você não vai quebrar a parede do hotel para trocar a tomada, nem vai cortar o cabo do seu notebook. Você simplesmente coloca um **adaptador** no meio. Ele pluga na parede (conversando com os pinos chatos) e oferece uma entrada para o seu notebook (conversando com os pinos redondos). Ele traduz a conexão física entre os dois mundos.

---

Na programação, isso acontece o tempo todo. Imagine que o seu sistema moderno trabalha exclusivamente com dados no formato JSON, mas você precisa se integrar a um sistema de pagamentos de um banco antigo que só cospe dados no formato XML.

Em vez de sujar todo o seu código moderno ensinando-o a ler XML, você cria uma classe `Adapter`. Esse Adaptador recebe o XML do banco, traduz silenciosamente para JSON e entrega o resultado perfeitamente mastigado para o seu sistema principal:

```fluxo
Banco antigo (XML)
Adapter
Seu sistema (JSON)
```

> [!sim] Por que ele é útil?
>
> - **Integração indolor:** é a melhor forma de conectar o seu sistema a bibliotecas de terceiros, APIs externas ou sistemas legados (antigos) sem “contaminar” o seu código principal.
> - **Preserva o código original ([Open/Closed](/conceitos/solid#open-closed-principle)):** você não precisa alterar o sistema antigo (que muitas vezes você nem tem permissão para editar) e não precisa quebrar o seu sistema novo. Apenas a peça intermediária é criada.
> - **Tradução centralizada:** toda a lógica feia de converter um formato para o outro fica trancada e isolada dentro do Adaptador, mantendo o resto do software limpo e organizado.

## Código de exemplo

O **Adapter** converte uma interface incompatível para o formato que o cliente espera. Aqui, o sistema chama:

```ts
processor.pay(payment);
```

Mas o gateway legado aceita apenas XML. Porque, aparentemente, algumas integrações ainda vivem em 2007.

- **Contrato esperado pelo cliente:** `payment-processor.ts`
- **Gateway legado:** `legacy.gateway.ts`
- **Adapter:** `legacy-payment.adapter.ts`
- **Configuração no módulo:** `payment.module.ts`
- **Cliente:** `order.service.ts`

```ts payment-processor.ts
export type Payment = {
  amount: number;
  customerId: string;
};

export interface PaymentProcessor {
  pay(payment: Payment): Promise<void>;
}

export const PAYMENT_PROCESSOR = Symbol('PAYMENT_PROCESSOR');
```

```ts legacy.gateway.ts
import { Injectable } from '@nestjs/common';

@Injectable()
export class LegacyGateway {
  async makeTransaction(xml: string): Promise<void> {
    console.log(`Pagamento legado: ${xml}`);
  }
}
```

```ts legacy-payment.adapter.ts
import { Injectable } from '@nestjs/common';
import { LegacyGateway } from './legacy.gateway';
import { Payment, PaymentProcessor } from './payment-processor';

@Injectable()
export class LegacyPaymentAdapter implements PaymentProcessor {
  constructor(
    private readonly gateway: LegacyGateway,
  ) {}

  async pay(payment: Payment): Promise<void> {
    const xml = `
      <payment>
        <amount>${payment.amount}</amount>
        <customerId>${payment.customerId}</customerId>
      </payment>
    `;

    await this.gateway.makeTransaction(xml);
  }
}
```

```ts payment.module.ts
import { Module } from '@nestjs/common';
import { LegacyPaymentAdapter } from './legacy-payment.adapter';
import { LegacyGateway } from './legacy.gateway';
import { OrderService } from './order.service';
import { PAYMENT_PROCESSOR } from './payment-processor';

@Module({
  providers: [
    LegacyGateway,
    LegacyPaymentAdapter,
    {
      provide: PAYMENT_PROCESSOR,
      useExisting: LegacyPaymentAdapter,
    },
    OrderService,
  ],
  exports: [PAYMENT_PROCESSOR, OrderService],
})
export class PaymentModule {}
```

```ts order.service.ts
import { Inject, Injectable } from '@nestjs/common';
import {
  PAYMENT_PROCESSOR,
  type PaymentProcessor,
} from './payment-processor';

@Injectable()
export class OrderService {
  constructor(
    @Inject(PAYMENT_PROCESSOR)
    private readonly processor: PaymentProcessor,
  ) {}

  checkout(): Promise<void> {
    return this.processor.pay({
      amount: 100,
      customerId: '123',
    });
  }
}
```


> [!atencao]
>
> Em um sistema real, escape os valores antes de colocá-los no XML ou use uma biblioteca. Um `<` ou um `&` no `customerId` quebraria a mensagem.

### A essência do Adapter

```ts
pay(payment: Payment) {
  const xml = convertToXml(payment);

  return legacyGateway.makeTransaction(xml);
}
```

O cliente fala em objetos modernos; o Adapter traduz para XML e conversa com o sistema legado sem contaminar o restante da aplicação.

## Animação de exemplo

```animacao
adapter
```
