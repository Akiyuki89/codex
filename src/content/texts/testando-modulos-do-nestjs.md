> [!definicao]
>
> O `Test.createTestingModule()` monta um **container de verdade**, com os seus módulos, e deixa **trocar peças** antes de ligar. É assim que se testa a montagem, e não só a regra.

> [!analogia] O carro na bancada
>
> O motor é o mesmo, os fios são os mesmos. Só o tanque foi trocado por um galão.
>
> Se der partida ali, vai dar na rua.

## O que ele prova

O [teste unitário](/conceitos/testes-unitarios-no-nestjs) usa `new` e prova a regra. Este prova que o Nest **consegue montar**: tokens, imports, exports, fábricas.

```animacao
troca-antes-de-ligar
```

## O teste mais barato que existe

```ts app.module.spec.ts
import { Test } from '@nestjs/testing';
import { it } from 'vitest';
import { AppModule } from './app.module';
import { PG_POOL } from './database.providers';

it('monta a aplicação inteira', async () => {
  const moduleRef = await Test.createTestingModule({ imports: [AppModule] })
    .overrideProvider(PG_POOL)
    .useValue({ query: async () => ({ rows: [] }), end: async () => undefined })
    .compile();

  await moduleRef.close();
});
```

Cinco linhas, e nunca mais um deploy com `Nest can't resolve dependencies`.

## O que dá para trocar

| Método | Troca |
| --- | --- |
| `overrideProvider(TOKEN)` | Um provider |
| `overrideModule(X).useModule(Y)` | Um módulo inteiro |
| `overrideGuard(X)` | Um guard usado com `@UseGuards` |
| `overrideInterceptor`, `overridePipe`, `overrideFilter` | Os outros [enhancers](/conceitos/enhancers-avancados) |

Cada um termina com `useValue`, `useClass` ou `useFactory`. E o original **nem chega a ser criado**: a fábrica que conecta ao banco não roda.

## O guard global que não troca

```ts app.module.ts
import { Controller, Get, Module } from '@nestjs/common';
import { APP_GUARD } from '@nestjs/core';
import { AuthGuard } from './auth.guard';
import { databaseProvider } from './database.providers';

@Controller('orders')
class OrdersController {
  @Get()
  list() {
    return [];
  }
}

@Module({
  controllers: [OrdersController],
  providers: [
    databaseProvider,
    AuthGuard,
    // Com useClass, o guard fica atrás do token, e o teste não o alcança
    { provide: APP_GUARD, useExisting: AuthGuard },
  ],
})
export class AppModule {}
```

```ts orders.spec.ts
import { Test } from '@nestjs/testing';
import request from 'supertest';
import { it } from 'vitest';
import { AppModule } from './app.module';
import { AuthGuard } from './auth.guard';
import { PG_POOL } from './database.providers';

it('lista os pedidos de quem está logado', async () => {
  const moduleRef = await Test.createTestingModule({ imports: [AppModule] })
    .overrideProvider(PG_POOL)
    .useValue({ end: async () => undefined })
    .overrideProvider(AuthGuard)
    .useValue({ canActivate: () => true })
    .compile();
  const app = await moduleRef.createNestApplication().init();

  await request(app.getHttpServer()).get('/orders').expect(200);

  await app.close();
});
```

Troque o guard só quando o assunto do teste é **outro**. O guard de verdade precisa do seu próprio [teste E2E](/conceitos/testes-e2e).

## Verificando o que foi para o log

Às vezes, o log **é** o comportamento, como o aviso de uma segunda tentativa:

```ts retry.spec.ts
import { CapturingLogger, Test } from '@nestjs/testing';
import { expect, it } from 'vitest';
import { RetryingClient } from './retrying.client';

it('avisa quando precisou tentar de novo', async () => {
  const logger = new CapturingLogger();
  const moduleRef = await Test.createTestingModule({ providers: [RetryingClient] })
    .setLogger(logger)
    .compile();

  expect(await moduleRef.get(RetryingClient).call()).toBe('ok');
  logger.assertLogged({
    level: 'warn',
    context: 'RetryingClient',
    message: /tentativa 2/,
  });
  logger.assertNotLogged({ level: 'error' });
});
```

## `get` ou `resolve`

| Provider | Busque com |
| --- | --- |
| Singleton | `moduleRef.get(X)` |
| `REQUEST` ou `TRANSIENT` | `await moduleRef.resolve(X)` |
| Exportado por outro módulo | `moduleRef.get(X)`, que procura em todos |

E lembre-se: o `compile()` **não** roda os hooks. Para o `onModuleInit` acontecer, chame `await moduleRef.init()`.

## Erros comuns

### 1. Trocar tudo

Com dez `overrideProvider`, o que sobrou para testar? Volte ao teste unitário.

### 2. Registrar de novo em vez de trocar

`providers: [{ provide: X, useValue: fake }]` no módulo de teste **não** altera o X que o `AppModule` já tem. Use o `overrideProvider`.

### 3. Um container por teste

Montar custa centenas de milissegundos em uma aplicação grande. Monte no `beforeAll`, e limpe os dados no `beforeEach`.
