> [!definicao]
>
> **Anti-corruption layer** (ACL) é uma camada de **tradução** entre o seu sistema e o de outra empresa. O formato deles para nela. Do lado de dentro, só circula o seu modelo.

> [!analogia] O intérprete
>
> Na reunião com o cliente estrangeiro, quem fala os dois idiomas é o intérprete. O resto da equipe continua falando português.
>
> Se o cliente mudar, troca-se o intérprete, e não a equipe.

## Qual problema resolve

O provedor chama de `txn_st` o que você chama de status. Sem tradução, esse nome entra no service, no banco e na tela. No dia em que ele mudar, tudo muda junto:

```animacao
modelo-contaminado
```

```fluxo
Provider DTO: o formato deles
ACL: valida e traduz
Domain model: o seu formato
```

## O que a ACL traduz

| Deles | Seu |
| --- | --- |
| `txn_st: "04"` | `status: 'declined'` |
| `amt: "149.90"`, em texto | `amountCents: 14990` |
| `dt: "23/12/2026"` | Um `Date` |
| Erro `E1041`, com status 200 | `CardDeclinedError` |
| Três chamadas para montar um dado | Um método |

## Na prática

```ts payment-gateway.port.ts
// O que o SEU sistema precisa, com as SUAS palavras
export interface Payment {
  id: string;
  status: 'approved' | 'declined' | 'pending';
  amountCents: number;
}

export abstract class PaymentGateway {
  abstract charge(orderId: string, amountCents: number): Promise<Payment>;
}
```

```ts acme-payment.mapper.ts
import { z } from 'zod';
import type { Payment } from './payment-gateway.port';

// O formato deles, conferido ao chegar
export const acmeResponseSchema = z.object({
  txn_id: z.string().min(1),
  txn_st: z.string(),
  amt: z.string().regex(/^\d+\.\d{2}$/),
});

export type AcmeResponse = z.infer<typeof acmeResponseSchema>;

const STATUS: Record<string, Payment['status']> = {
  '00': 'approved',
  '04': 'declined',
  '09': 'pending',
};

export function toPayment(response: AcmeResponse): Payment {
  const status = STATUS[response.txn_st];

  // Um código novo não pode virar “aprovado” por descuido
  if (!status) throw new Error(`Status desconhecido da Acme: ${response.txn_st}`);

  return {
    id: response.txn_id,
    status,
    amountCents: Number(response.amt.replace('.', '')),
  };
}

export const toAcmeAmount = (cents: number) => (cents / 100).toFixed(2);
```

```ts acme-payment.gateway.ts
import { BadGatewayException, Injectable } from '@nestjs/common';
import { HttpClient, toHttpException } from '@nestjs/http-client';
import { acmeResponseSchema, toAcmeAmount, toPayment } from './acme-payment.mapper';
import { PaymentGateway } from './payment-gateway.port';

@Injectable()
export class AcmePaymentGateway extends PaymentGateway {
  constructor(private readonly http: HttpClient) {
    super();
  }

  async charge(orderId: string, amountCents: number) {
    const { data } = await this.http
      .post<unknown>('/v2/txn', {
        json: { ref: orderId, amt: toAcmeAmount(amountCents) },
        headers: { 'idempotency-key': `charge-${orderId}` },
        retry: { methods: ['POST'] },
      })
      .catch((error: unknown) => {
        throw toHttpException(error);
      });

    const response = acmeResponseSchema.safeParse(data);
    if (!response.success) {
      throw new BadGatewayException('O provedor respondeu em um formato inesperado');
    }

    return toPayment(response.data);
  }
}
```

```ts payments.module.ts
import { Module } from '@nestjs/common';
import { HttpClientModule } from '@nestjs/http-client';
import { AcmePaymentGateway } from './acme-payment.gateway';
import { PaymentGateway } from './payment-gateway.port';

@Module({
  imports: [
    HttpClientModule.registerAsync({
      useFactory: () => ({ baseUrl: process.env.ACME_API_URL!, timeout: '5s' }),
    }),
  ],
  // Trocar de provedor é trocar esta linha e escrever outro tradutor
  providers: [{ provide: PaymentGateway, useClass: AcmePaymentGateway }],
  exports: [PaymentGateway],
})
export class PaymentsModule {}
```

O **mapper** é uma função pura. Testá-lo é passar uma resposta real gravada e conferir a saída, sem rede.

## O contrato nasce do seu lado

> [!nao] Copiado do provedor
>
> `createTxn(payload: AcmePayload): AcmeResponse`. É a API deles com outro nome.

> [!sim] Escrito pela necessidade
>
> `charge(orderId, amountCents): Payment`. Qualquer provedor caberia aqui.

## Quando usar

- **Vale** para sistemas legados, provedores que podem ser trocados e APIs com nomes ou regras estranhas.
- **Vale** também para outro time da empresa, se o modelo dele não serve para você.
- **Não vale** para uma biblioteca estável que já fala o seu idioma. Traduzir `Date` para `MyDate` só cria trabalho.

É a mesma família do [Adapter](/conceitos/adapter). A diferença é o objetivo: o Adapter encaixa uma interface, e a ACL protege um **modelo**.

## Erros comuns

### 1. Repassar o status desconhecido

Um `status ?? 'approved'` transforma uma novidade do provedor em prejuízo. Falhe alto.

### 2. Guardar só a tradução

Salve também a resposta original, sem dados sensíveis. Em uma disputa, é ela que vale.

### 3. Regra de negócio no tradutor

Ele converte. Decidir se o pedido pode ser pago é com o domínio.

---

> [!dominio] Critério de domínio
>
> Modele um fluxo que atravessa dois serviços e um provedor, com:
>
> - **transação local** em cada serviço;
> - **outbox** na saída;
> - **consumidor idempotente** na entrada;
> - **saga** para desfazer.
>
> E justifique cada padrão. Se você não souber dizer **qual falha** ele evita, tire-o do desenho.
