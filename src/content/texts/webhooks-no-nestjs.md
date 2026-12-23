> [!definicao]
>
> **Webhook** é uma requisição que **outro sistema faz para você** quando algo acontece: o pagamento foi aprovado, o pacote saiu. Em vez de perguntar toda hora, você é avisado.

> [!analogia] O interfone
>
> Você não desce à portaria de dez em dez minutos. O entregador interfona.
>
> Só que qualquer um pode apertar o botão. Antes de abrir, confira quem é. E se ele tocar duas vezes, a encomenda continua sendo uma só.

## Uma URL pública que mexe em dinheiro

Quem descobre o endereço pode mandar “pagamento aprovado”. Por isso, cada aviso passa por seis proteções:

| Proteção | Contra o quê |
| --- | --- |
| **Assinatura** | Alguém se passando pelo provedor, ou mudando o corpo |
| **Timestamp** | Um aviso verdadeiro, capturado e reenviado dias depois |
| **Replay protection** | O mesmo aviso usado de novo dentro do prazo |
| **Event id** | O reenvio normal do provedor cobrando ou creditando em dobro |
| **Limite de payload** | Um corpo enorme ocupando a memória |
| **Retry-safe** | Uma falha no meio deixando o trabalho pela metade |

O **id do evento** resolve duas de uma vez: replay malicioso e reenvio legítimo são, para você, o mesmo id chegando de novo.

## Como a assinatura funciona

Você e o provedor têm o mesmo segredo. Ele calcula um **HMAC** de `id.timestamp.corpo` e manda no cabeçalho. Você refaz a conta e compara:

```ts verify-signature.ts
import { createHmac, timingSafeEqual } from 'node:crypto';

const TOLERANCE_SECONDS = 300;

export function verifySignature(
  headers: Record<string, string | undefined>,
  rawBody: Buffer, // os bytes que chegaram, e não o JSON refeito
  secret: string, // whsec_...
): boolean {
  const id = headers['webhook-id'];
  const timestamp = headers['webhook-timestamp'];
  const signatures = headers['webhook-signature'];
  if (!id || !timestamp || !signatures) return false;

  // Velho demais, ou do futuro
  const age = Math.abs(Date.now() / 1000 - Number(timestamp));
  if (!(age <= TOLERANCE_SECONDS)) return false;

  const key = Buffer.from(secret.replace('whsec_', ''), 'base64');
  const expected = createHmac('sha256', key)
    .update(`${id}.${timestamp}.`)
    .update(rawBody)
    .digest();

  // Pode vir mais de uma, enquanto o provedor troca o segredo
  return signatures.split(' ').some((item) => {
    const received = Buffer.from(item.replace('v1,', ''), 'base64');

    // Compara em tempo constante: o === entrega a resposta aos poucos
    return received.length === expected.length && timingSafeEqual(received, expected);
  });
}
```

Esse é o formato do **Standard Webhooks**. Stripe e GitHub usam a mesma ideia, com outros cabeçalhos.

> [!atencao] O corpo precisa ser o original
>
> `JSON.stringify(req.body)` pode mudar um espaço, e a assinatura deixa de bater. Ligue o `rawBody`.

## No Nest, já vem pronto

O pacote oficial confere a assinatura e o prazo, e guarda os ids já processados:

```bash
npm i @nestjs/webhooks @nestjs/outbox
```

```ts main.ts
import { NestFactory } from '@nestjs/core';
import type { NestExpressApplication } from '@nestjs/platform-express';
import { AppModule } from './app.module';

async function bootstrap() {
  const app = await NestFactory.create<NestExpressApplication>(AppModule, {
    rawBody: true, // guarda os bytes que foram assinados
  });
  app.useBodyParser('json', { limit: '200kb' });
  app.enableShutdownHooks();
  await app.listen(3000);
}
void bootstrap();
```

```ts app.module.ts
import { Module } from '@nestjs/common';
import { OutboxModule, OutboxStorage } from '@nestjs/outbox';
import { fromTypeOrm, PostgresOutboxStore } from '@nestjs/outbox/postgres';
import { TypeOrmModule } from '@nestjs/typeorm';
import { WebhooksModule, WebhooksStorage } from '@nestjs/webhooks';
import { PostgresWebhookStore } from '@nestjs/webhooks/postgres';
import { DataSource } from 'typeorm';
import { PaymentsModule } from './payments.module';

@Module({
  imports: [
    TypeOrmModule.forRoot({
      type: 'postgres',
      url: process.env.DATABASE_URL,
      autoLoadEntities: true,
    }),
    OutboxModule.forRoot(),
    WebhooksModule.forRoot({
      receivers: {
        payments: { scheme: 'standard', secret: process.env.PAYMENTS_WEBHOOK_SECRET! },
      },
    }),
    PaymentsModule,
  ],
  providers: [
    {
      provide: PostgresOutboxStore, // guarda os ids recebidos
      inject: [DataSource, OutboxStorage],
      useFactory: (dataSource: DataSource, storage: OutboxStorage) =>
        new PostgresOutboxStore({ executor: fromTypeOrm(dataSource) }, storage),
    },
    {
      provide: PostgresWebhookStore, // guarda os webhooks que você envia
      inject: [DataSource, WebhooksStorage],
      useFactory: (dataSource: DataSource, storage: WebhooksStorage) =>
        new PostgresWebhookStore({ executor: fromTypeOrm(dataSource) }, storage),
    },
  ],
})
export class AppModule {}
```

Para a Stripe, use `scheme: 'stripe'`. Para o GitHub, `scheme: 'github'`.

## O mesmo aviso chega duas vezes

O provedor só para de reenviar quando recebe um 2xx. Se a sua resposta se perder no caminho, ele manda de novo, e está certo em mandar:

```animacao
webhook-repetido
```

O id é gravado **na mesma transação** do efeito. Ou os dois valem, ou nenhum:

```ts payments-webhook.controller.ts
import { Controller, HttpCode, Post } from '@nestjs/common';
import { IncomingWebhook, VerifyWebhook } from '@nestjs/webhooks';
import { DataSource } from 'typeorm';
import { OrdersService } from './orders.service';

interface PaymentEvent {
  type: string;
  data: { orderId: string; paymentId: string; amount: number };
}

@Controller('webhooks/payments')
export class PaymentsWebhookController {
  constructor(
    private readonly dataSource: DataSource,
    private readonly orders: OrdersService,
  ) {}

  @Post()
  @HttpCode(200)
  @VerifyWebhook('payments') // 401 se a assinatura ou o prazo não baterem
  async receive(@IncomingWebhook() webhook: IncomingWebhook<PaymentEvent>) {
    const { type, data } = webhook.payload;
    if (type !== 'payment.succeeded') return; // 200: recebido, mas não interessa

    await this.dataSource.transaction(async (manager) => {
      // Id repetido: não executa, e responde 200 do mesmo jeito
      await webhook.processInTransaction(manager, () =>
        this.orders.confirmPayment(manager, data),
      );
    });
  }
}
```

```ts orders.service.ts
import { ConflictException, Injectable } from '@nestjs/common';
import type { EntityManager } from 'typeorm';
import { Order } from './order.entity';

@Injectable()
export class OrdersService {
  async confirmPayment(
    manager: EntityManager,
    payment: { orderId: string; paymentId: string; amount: number },
  ) {
    // Confere o valor: assinatura certa não quer dizer pedido certo
    const { affected } = await manager.update(
      Order,
      { id: payment.orderId, status: 'placed', total: payment.amount },
      { status: 'paid', paymentId: payment.paymentId },
    );
    if (!affected) throw new ConflictException('O pagamento não confere com o pedido');
  }
}
```

## O que responder

| Situação | Resposta | O que o provedor faz |
| --- | --- | --- |
| Processado | `200` | Para |
| Repetido | `200` | Para |
| Evento que você não usa | `200` | Para |
| Assinatura inválida | `401` | Tenta de novo e alerta o dono |
| Seu banco caiu | `500` | Tenta de novo, que é o que você quer |

Responda rápido: muitos provedores desistem em poucos segundos. Se o trabalho é longo, grave o aviso, responda e processe em uma [fila](/conceitos/filas-de-tarefas).

## Quando é você quem envia

Os papéis se invertem: agora você assina, tenta de novo e guarda o histórico. O mesmo pacote cuida disso, a partir do [outbox](/conceitos/eventos-de-dominio-no-nestjs):

```ts shipping.service.ts
import { Injectable } from '@nestjs/common';
import { Webhooks } from '@nestjs/webhooks';
import { DataSource, type EntityManager } from 'typeorm';
import { Order } from './order.entity';

@Injectable()
export class ShippingService {
  constructor(
    private readonly dataSource: DataSource,
    private readonly webhooks: Webhooks<EntityManager>,
  ) {}

  async ship(orderId: string) {
    await this.dataSource.transaction(async (manager) => {
      const order = await manager.findOneByOrFail(Order, { id: orderId });
      await manager.update(Order, orderId, { status: 'shipped' });

      // Só sai se a transação valer
      await this.webhooks.dispatch(manager, {
        type: 'order.shipped',
        tenant: order.partnerId,
        data: { orderId },
      });
    });
  }
}
```

A URL de destino foi digitada por um cliente. Ela pode apontar para dentro da sua rede, o ataque de [SSRF](/conceitos/owasp-para-apis). O pacote já recusa endereços internos.

## Erros comuns

### 1. Pôr a rota atrás do login

O provedor não tem usuário nem token. Marque a rota como pública: quem a protege é a assinatura.

### 2. Confiar na ordem

“Enviado” pode chegar antes de “pago”. Confira o estado atual, ou busque o dado na API do provedor.

### 3. Guardar o id depois do trabalho

Se o processo cair entre os dois, o reenvio repete tudo. Use a mesma transação.

### 4. Descobrir em produção

Localmente, o provedor não alcança o `localhost`. Use a CLI dele ou um túnel, e escreva um teste com `signWebhook`, de `@nestjs/webhooks/testing`.
