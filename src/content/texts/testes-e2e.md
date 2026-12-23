> [!definicao]
>
> **Teste E2E** percorre o sistema **inteiro**, como um cliente faria: entra uma requisição HTTP, passa por guards, pipes, controller, regra e banco, e sai uma resposta.

> [!analogia] O ensaio geral
>
> Cada músico já treinou a sua parte. O ensaio geral mostra se eles tocam juntos.
>
> Ninguém faz um ensaio geral para corrigir uma nota.

## O que só ele encontra

```animacao
pecas-certas-montagem-errada
```

O guard está testado. O controller também. Mas alguém esqueceu o `@UseGuards()`, e a rota está aberta. Só quem entra pela porta da frente percebe.

## Na prática

Primeiro, garanta que o teste monta a **mesma** aplicação da produção. O que fica solto no `main.ts` não existe no teste:

```ts app.setup.ts
import { type INestApplication, ValidationPipe } from '@nestjs/common';

// Usado pelo main.ts e pelos testes
export function setupApp(app: INestApplication) {
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
    }),
  );
  return app;
}
```

```ts orders.e2e-spec.ts
import type { INestApplication } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { Test } from '@nestjs/testing';
import request from 'supertest';
import { DataSource } from 'typeorm';
import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import { AppModule } from '../src/app.module';
import { setupApp } from '../src/app.setup';
import { PaymentGateway } from '../src/payment.gateway';

describe('Pedidos', () => {
  let app: INestApplication;
  const charges: string[] = [];

  beforeAll(async () => {
    const moduleRef = await Test.createTestingModule({ imports: [AppModule] })
      .overrideProvider(PaymentGateway) // o único de mentira: é de outra empresa
      .useValue({ charge: async (orderId: string) => void charges.push(orderId) })
      .compile();

    app = setupApp(moduleRef.createNestApplication());
    await app.init();
  });

  afterAll(() => app?.close());

  beforeEach(async () => {
    charges.length = 0;
    await app.get(DataSource).query('TRUNCATE orders');
  });

  const api = () => request(app.getHttpServer());
  const tokenOf = (tenantId: string) =>
    `Bearer ${app.get(JwtService).sign({ sub: 'user-1', tenantId })}`;
  const createOrder = (tenantId: string) =>
    api().post('/orders').set('Authorization', tokenOf(tenantId)).send({ total: 5_000 });

  it('cria, cobra e devolve o pedido', async () => {
    const created = await createOrder('acme').expect(201);

    expect(charges).toEqual([created.body.id]);
    await api()
      .get(`/orders/${created.body.id}`)
      .set('Authorization', tokenOf('acme'))
      .expect(200, { id: created.body.id, total: 5_000 });
  });

  it('exige login', async () => {
    await api().post('/orders').send({ total: 5_000 }).expect(401);
  });

  it('recusa um token adulterado', async () => {
    await api()
      .post('/orders')
      .set('Authorization', `${tokenOf('acme')}x`)
      .send({ total: 5_000 })
      .expect(401);
  });

  it('não mostra o pedido de outra empresa', async () => {
    const { body } = await createOrder('acme').expect(201);

    await api()
      .get(`/orders/${body.id}`)
      .set('Authorization', tokenOf('rival'))
      .expect(404);
  });

  it.each([{ total: -1 }, { total: 'muito' }, { total: 1, isPaid: true }, {}])(
    'recusa a entrada %j',
    async (body) => {
      await api()
        .post('/orders')
        .set('Authorization', tokenOf('acme'))
        .send(body)
        .expect(400);
    },
  );
});
```

O banco é de verdade, com [Testcontainers](/conceitos/testes-de-integracao). O token é assinado pelo próprio `JwtService`, e a autenticação roda inteira.

## Quantos escrever

Poucos. Escolha pelo **estrago**:

- o caminho que traz dinheiro;
- o login;
- o acesso entre empresas;
- o que já quebrou em produção.

As vinte variações do cálculo de desconto são [testes unitários](/conceitos/testes-unitarios-no-nestjs).

## Segurança também se testa

| Teste | Resposta esperada |
| --- | --- |
| Token inválido ou vencido | 401 |
| Dado de outra empresa | 404 |
| Usuário comum em rota de administrador | 403 |
| Campo a mais no corpo | 400 |
| Corpo enorme | 413 |
| Cem tentativas de login | 429 |

## Erros comuns

### 1. Trocar o guard por um que sempre deixa passar

O teste fica fácil, e deixa de testar justamente o que mais importa.

### 2. Aceitar o teste que falha às vezes

Se todos clicam em “rodar de novo”, ninguém acredita mais no vermelho. Conserte ou apague **hoje**.

### 3. Não fechar a aplicação

Sem `app.close()`, a conexão fica aberta, e o processo não termina.
