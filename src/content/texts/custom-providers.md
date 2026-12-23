> [!definicao]
>
> **Custom provider** é uma instrução para o container: “quando alguém pedir **isto**, entregue **aquilo**”. O `isto` é o **token**. O `aquilo`, você decide.

> [!analogia] A recepção do hotel
>
> Você pede “um táxi”. A recepção resolve qual carro vem.
>
> Se a empresa de táxi mudar, você continua ligando para o mesmo ramal.

## A forma curta esconde a longa

```ts
providers: [OrdersService]
// é o mesmo que
providers: [{ provide: OrdersService, useClass: OrdersService }]
```

O token é a própria classe. Quando você separa os dois, ganha o poder de trocar.

## As quatro formas

| Forma | Entrega | Use para |
| --- | --- | --- |
| `useClass` | Uma instância da classe | Escolher a implementação |
| `useValue` | Um valor pronto | Constantes, e fakes nos testes |
| `useFactory` | O que a função devolver | O que precisa de configuração ou de `await` |
| `useExisting` | **A mesma** instância de outro token | Um segundo nome |

```animacao
token-e-implementacao
```

## Na prática

```ts payments.ts
import { Injectable } from '@nestjs/common';

// Classe abstrata: serve de tipo E de token
export abstract class PaymentGateway {
  abstract charge(amount: number): Promise<string>;
}

@Injectable()
export class StripeGateway implements PaymentGateway {
  async charge(amount: number) {
    return `stripe-${amount}`;
  }
}

@Injectable()
export class SandboxGateway implements PaymentGateway {
  async charge(amount: number) {
    return `sandbox-${amount}`;
  }
}
```

```ts database.providers.ts
import type { Provider } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Pool } from 'pg';

export const PG_POOL = Symbol('PG_POOL');

export const databaseProvider: Provider = {
  provide: PG_POOL,
  inject: [ConfigService],
  // Assíncrona: a aplicação só termina de subir depois que ela responder
  useFactory: async (config: ConfigService) => {
    const pool = new Pool({
      connectionString: config.getOrThrow('DATABASE_URL'),
      connectionTimeoutMillis: 3_000,
    });
    await pool.query('SELECT 1'); // falhou aqui? O deploy para, e ninguém percebe
    return pool;
  },
};
```

```ts orders.module.ts
import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { databaseProvider } from './database.providers';
import { OrdersService } from './orders.service';
import { PaymentGateway, SandboxGateway, StripeGateway } from './payments';

@Module({
  imports: [ConfigModule],
  providers: [
    OrdersService,
    databaseProvider,
    {
      provide: PaymentGateway,
      useClass: process.env.PAYMENTS === 'live' ? StripeGateway : SandboxGateway,
    },
  ],
  exports: [OrdersService],
})
export class OrdersModule {}
```

```ts orders.service.ts
import { Inject, Injectable, type OnApplicationShutdown } from '@nestjs/common';
import type { Pool } from 'pg';
import { PG_POOL } from './database.providers';
import { PaymentGateway } from './payments';

@Injectable()
export class OrdersService implements OnApplicationShutdown {
  constructor(
    private readonly payments: PaymentGateway, // o token é a classe: sem @Inject
    @Inject(PG_POOL) private readonly pool: Pool, // o token é um Symbol: com @Inject
  ) {}

  async pay(amount: number) {
    const receipt = await this.payments.charge(amount);
    const { rows } = await this.pool.query('SELECT now() AS "paidAt"');
    return { receipt, paidAt: rows[0].paidAt as Date };
  }

  onApplicationShutdown() {
    return this.pool.end();
  }
}
```

## Que token usar

| Token | Vantagem | Cuidado |
| --- | --- | --- |
| Classe abstrata | É tipo e token, dispensa o `@Inject` | — |
| `Symbol` | Nunca colide | Exige `@Inject`, e o tipo fica por sua conta |
| Texto | Fácil de ler | Dois iguais colidem em silêncio |
| Interface | — | **Não funciona**: some na compilação |

## `useExisting` não é `useClass`

```ts
{ provide: 'LOGGER', useClass: AppLogger }    // OUTRA instância
{ provide: 'LOGGER', useExisting: AppLogger } // a MESMA instância
```

Se a classe guarda uma conexão ou um contador, a diferença aparece em produção.

## Erros comuns

### 1. O erro que todos encontram

`Nest can't resolve dependencies of the OrdersService (?, PG_POOL)`. O `?` é o que falta. Confira, nesta ordem: está em `providers`? O módulo dono **exporta**? Este módulo **importa** o dono?

### 2. Fábrica sem `inject`

Os parâmetros chegam `undefined`. A ordem do `inject` é a ordem dos parâmetros.

### 3. Trocar por ambiente dentro do service

`if (production)` espalhado é o que o provider veio evitar. Decida **uma vez**, no módulo.
