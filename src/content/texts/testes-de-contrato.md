> [!definicao]
>
> **Teste de contrato** verifica se dois sistemas ainda **se entendem**, sem precisar ligar os dois ao mesmo tempo. O contrato diz quais campos existem, com qual tipo.

> [!analogia] A tomada
>
> O fabricante do abajur não testa em todas as casas. Os dois lados seguem a mesma norma.
>
> Se alguém resolver mudar o pino, a norma acusa antes de o abajur chegar à loja.

## O problema

```animacao
campo-renomeado
```

Os testes da API passaram. Os do aplicativo também, porque ele usa uma resposta de mentira, com o formato **antigo**. Os dois estão verdes, e juntos não funcionam.

## O que quebra e o que não quebra

| Mudança | Quebra? |
| --- | --- |
| Acrescentar um campo na resposta | Não |
| Acrescentar um campo **opcional** na entrada | Não |
| Remover ou renomear um campo | **Sim** |
| Trocar o tipo: `42` por `"42"` | **Sim** |
| Tornar obrigatório o que era opcional | **Sim** |
| Um valor novo em um enum da resposta | **Talvez**: quem usa pode não esperar |

## Caminho 1: OpenAPI

Serve quando você não conhece todos os consumidores, ou quando um só time cuida dos dois lados. Gere o documento, guarde no repositório e **compare** a cada mudança:

```ts openapi.ts
import { writeFileSync } from 'node:fs';
import { NestFactory } from '@nestjs/core';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import { AppModule } from './app.module';

async function generate() {
  const app = await NestFactory.create(AppModule, { logger: false });
  const config = new DocumentBuilder().setTitle('Orders API').setVersion('1').build();
  const document = SwaggerModule.createDocument(app, config);

  writeFileSync('openapi.json', `${JSON.stringify(document, null, 2)}\n`);
  await app.close();
}

void generate();
```

```bash
# O documento da main contra o desta branch. Falha se algo quebrar quem usa
git show origin/main:openapi.json > base.json
docker run --rm -v "$PWD:/w" tufin/oasdiff \
  breaking /w/base.json /w/openapi.json --fail-on ERR
```

## Caminho 2: Pact

Serve entre times que conversam. Aqui, **quem consome** escreve o que usa, e quem fornece verifica se ainda entrega. O nome é *consumer-driven contract*.

```fluxo
O consumidor descreve o que usa
O teste gera um arquivo: o pacto
O fornecedor roda o pacto contra a API de verdade
Passou: os dois podem ir para o ar
```

```ts orders.client.ts
export interface OrderSummary {
  id: string;
  total: number;
}

export async function getOrder(baseUrl: string, id: string): Promise<OrderSummary> {
  const response = await fetch(`${baseUrl}/orders/${id}`);
  if (!response.ok) throw new Error(`Orders API: ${response.status}`);

  const { id: orderId, total } = (await response.json()) as OrderSummary;
  return { id: orderId, total };
}
```

```ts orders.consumer.spec.ts
import { MatchersV3, PactV4 } from '@pact-foundation/pact';
import { expect, it } from 'vitest';
import { getOrder } from './orders.client';

const { integer, string } = MatchersV3;
const pact = new PactV4({ consumer: 'checkout-web', provider: 'orders-api', dir: 'pacts' });

it('lê o total de um pedido', () =>
  pact
    .addInteraction()
    .given('existe o pedido 42')
    .uponReceiving('uma consulta ao pedido 42')
    .withRequest('GET', '/orders/42')
    .willRespondWith(200, (builder) => {
      // O tipo importa, o valor é só um exemplo. Só os campos que eu uso
      builder.jsonBody({ id: string('42'), total: integer(5_000) });
    })
    .executeTest(async (server) => {
      expect(await getOrder(server.url, '42')).toEqual({ id: '42', total: 5_000 });
    }));
```

```ts orders.provider.spec.ts
import type { INestApplication } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import { Verifier } from '@pact-foundation/pact';
import { resolve } from 'node:path';
import { afterAll, beforeAll, it } from 'vitest';
import { AppModule } from './app.module';
import { OrdersStore } from './orders.store';

let app: INestApplication;

beforeAll(async () => {
  const moduleRef = await Test.createTestingModule({ imports: [AppModule] }).compile();
  app = moduleRef.createNestApplication();
  await app.listen(0);
});

afterAll(() => app?.close());

it('cumpre o que o checkout-web espera', async () => {
  const { port } = app.getHttpServer().address() as { port: number };

  await new Verifier({
    provider: 'orders-api',
    providerBaseUrl: `http://127.0.0.1:${port}`,
    pactUrls: [resolve('pacts/checkout-web-orders-api.json')],
    stateHandlers: {
      // Prepara o cenário que o consumidor pediu
      'existe o pedido 42': async () => app.get(OrdersStore).add({ id: '42', total: 900 }),
    },
  }).verifyProvider();
}, 30_000);
```

Em times separados, o arquivo viaja por um **Pact Broker**, que também responde à pergunta do deploy: “esta versão combina com o que está no ar?”.

## Qual usar

| Situação | Escolha |
| --- | --- |
| API pública | OpenAPI |
| Um time, front e back juntos | OpenAPI, com o cliente gerado a partir dele |
| Vários times e serviços internos | Pact |
| Um consumidor só, no mesmo repositório | Os tipos compartilhados já bastam |

## Precisa mesmo mudar?

Do mesmo jeito que no [banco de dados](/conceitos/estrategias-de-deploy): acrescente o novo, avise, espere todos migrarem e só então remova o antigo.

## Erros comuns

### 1. Exigir o que não usa

Se o pacto pede os 30 campos, qualquer mudança quebra você. Peça só os que lê.

### 2. Testar a regra no contrato

“O desconto é 10%” é teste da API. O contrato verifica o **formato**.

### 3. Pact para uma API de fora

O provedor não vai rodar o seu pacto. Para terceiros, use uma [ACL](/conceitos/anti-corruption-layer) que valida a resposta.
