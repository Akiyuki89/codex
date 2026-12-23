> [!definicao]
>
> Uma operação é **idempotente** quando repeti-la não muda o resultado. **End-to-end** quer dizer que isso vale do clique do cliente até o último sistema, e não só na primeira porta.

> [!analogia] O número do pedido na padaria
>
> Você faz o pedido, e o balcão anota “nº 57”. O papel vai para o forno, para a confeitaria e para o caixa.
>
> Se alguém gritar o 57 duas vezes, todos conferem o **mesmo número**, e sai um bolo só. Se cada setor inventasse um número novo, sairiam dois.

## Proteger a porta não basta

Uma operação atravessa vários sistemas, e **cada trecho** tem a própria repetição:

```fluxo
HTTP: o app repete ao perder a conexão
Service A: o processo cai e recomeça
Queue: a fila entrega de novo
Service B: o worker tenta outra vez
Provider: a resposta se perde
```

```animacao
chave-em-cada-etapa
```

A regra tem duas partes:

- **A chave nasce uma vez,** no início da operação, e viaja até o fim.
- **Cada trecho confere** antes de produzir o efeito.

| Trecho | A chave | Quem confere |
| --- | --- | --- |
| App → API | `Idempotency-Key`, criada **no clique** | O interceptor, antes do controller |
| API → banco | O id da operação | A chave única da tabela |
| Banco → fila | O id da linha do outbox | O publicador e a fila |
| Fila → worker | O mesmo id | O [inbox](/conceitos/outbox-e-inbox) |
| Worker → provedor | Uma chave derivada: `charge-{orderId}` | O próprio provedor |

## A primeira porta

```bash
npm i @nestjs/idempotency
```

```ts app.module.ts
import { Module } from '@nestjs/common';
import { IdempotencyModule } from '@nestjs/idempotency';
import { PaymentsModule } from './payments.module';

@Module({
  imports: [
    IdempotencyModule.forRoot({
      ttl: '48h', // mais do que o app fica tentando
      // A chave 1 da Ana não é a chave 1 do Beto
      scope: (request: { user?: { id: string } }) => request.user?.id,
    }),
    PaymentsModule,
  ],
})
export class AppModule {}
```

```ts payments.controller.ts
import { Controller, HttpCode, Param, Post } from '@nestjs/common';
import { Idempotent } from '@nestjs/idempotency';
import { PaymentsService } from './payments.service';

@Controller('orders')
export class PaymentsController {
  constructor(private readonly payments: PaymentsService) {}

  @Post(':id/pay')
  @HttpCode(202)
  @Idempotent({ required: true }) // sem a chave, 400
  pay(@Param('id') orderId: string) {
    return this.payments.request(orderId);
  }
}
```

| Situação | Resposta |
| --- | --- |
| Primeira vez | Executa e guarda a resposta |
| Repetida, já terminou | A resposta guardada |
| Repetida, ainda executando | `409`, com `Retry-After` |
| Mesma chave, outro conteúdo | `422` |

Por padrão, as chaves ficam na memória. Com várias réplicas, registre um store em Postgres ou Redis. Em produção, o pacote se recusa a subir sem um.

## Do banco ao provedor

O interceptor só vê o HTTP. Daqui em diante, a identidade é o **id do pagamento**:

```ts payments.service.ts
import { Injectable } from '@nestjs/common';
import { DataSource } from 'typeorm';

@Injectable()
export class PaymentsService {
  constructor(private readonly dataSource: DataSource) {}

  async request(orderId: string) {
    return this.dataSource.transaction(async (manager) => {
      // order_id é único: um pedido tem um pagamento, venha de onde vier
      const [created] = await manager.query(
        `INSERT INTO payments (order_id) VALUES ($1)
         ON CONFLICT (order_id) DO NOTHING RETURNING id`,
        [orderId],
      );
      if (created) {
        await manager.query('INSERT INTO outbox (topic, payload) VALUES ($1, $2)', [
          'payment.requested',
          JSON.stringify({ paymentId: created.id }),
        ]);
      }

      return { orderId, status: 'processing' };
    });
  }
}
```

```ts charge.consumer.ts
import { Injectable } from '@nestjs/common';
import { DataSource } from 'typeorm';
import { PaymentProvider } from './payment.provider';

@Injectable()
export class ChargeConsumer {
  constructor(
    private readonly dataSource: DataSource,
    private readonly provider: PaymentProvider,
  ) {}

  async handle({ paymentId }: { paymentId: string }) {
    const [payment] = await this.dataSource.query(
      'SELECT order_id AS "orderId", charge_id AS "chargeId" FROM payments WHERE id = $1',
      [paymentId],
    );
    if (!payment || payment.chargeId) return; // já cobrado

    // Caiu depois daqui? A mesma chave traz a mesma cobrança
    const charge = await this.provider.charge(payment.orderId, `payment-${paymentId}`);

    await this.dataSource.query(
      'UPDATE payments SET charge_id = $2 WHERE id = $1 AND charge_id IS NULL',
      [paymentId, charge.id],
    );
  }
}
```

A leitura do `chargeId` só economiza uma chamada. Quem garante uma cobrança só é a **chave enviada ao provedor**.

## E se o provedor não aceita chave?

Pergunte antes de repetir: consulte a API dele pela sua referência (o id do pedido). Se não houver consulta, **não repita sozinho**. Marque como “a conferir” e avise uma pessoa. Uma cobrança em dobro custa mais do que uma conferência.

## Erros comuns

### 1. Criar a chave a cada tentativa

Um `randomUUID()` dentro do retry faz cada tentativa parecer nova. Crie no clique e guarde.

### 2. Usar o conteúdo como chave

Duas compras iguais no mesmo dia são legítimas. O hash do corpo juntaria as duas.

### 3. `if` no lugar da chave única

Duas requisições passam juntas pelo `if`. O banco só deixa passar uma.

### 4. Guardar a chave por pouco tempo

Se o app tenta por 24 horas e a chave dura 1, a proteção acabou antes.
