> [!definicao]
>
> **Log estruturado** é um log em que cada linha é um **objeto com campos**, e não uma frase. A máquina filtra por `orderId` ou por `outcome`, sem adivinhar nada no meio do texto.

> [!analogia] A ficha e o bilhete
>
> “O rapaz da mesa quatro reclamou de novo” é um bilhete. Você lê um, dois, dez.
>
> Uma ficha com mesa, horário e motivo responde: “quantas reclamações da mesa quatro este mês?”.

## Frase ou objeto?

> [!nao] Uma frase
>
> `Pedido 42 do usuário 7 falhou depois de 1200ms`
>
> Para achar todos os lentos, você escreve uma expressão regular e torce.

> [!sim] Um objeto
>
> `{"event":"order_failed","orderId":"42","duration_ms":1200}`
>
> Para achar todos os lentos: `duration_ms > 1000`.

## Os campos que valem em toda linha

| Campo | Para quê |
| --- | --- |
| `timestamp` | Quando, sempre em UTC |
| `level` | Separa o que é urgente do que é registro |
| `service` | Qual aplicação |
| `environment` | Produção ou teste |
| `request_id` | Junta as linhas da mesma requisição |
| `trace_id` | Leva do log ao [trace](/conceitos/tracing-no-nestjs) |
| `event` | Um nome fixo: `order_created` |
| `duration_ms` | Quanto demorou |
| `outcome` | `success`, `failure`, `timeout` |

O `event` é o mais esquecido, e o mais útil. A mensagem muda quando alguém corrige a redação. O nome do evento, não.

## Correlation ID

Com cem requisições ao mesmo tempo, as linhas se misturam. Um id que acompanha a requisição **por todos os serviços** remonta a história:

```animacao
linhas-misturadas
```

Ele entra no cabeçalho `x-request-id`, aparece em cada log e **segue adiante** nas chamadas que você faz. Se já houver tracing, o `trace_id` cumpre boa parte desse papel.

## Na prática, com Pino

O Pino escreve JSON rápido. O `nestjs-pino` guarda o contexto da requisição, e **toda** linha escrita durante ela sai com o mesmo id, sem passar nada de mão em mão.

```bash
npm i nestjs-pino pino pino-http
```

```ts logger.module.ts
import { randomUUID } from 'node:crypto';
import { LoggerModule } from 'nestjs-pino';

// Só aceita um id de fora se ele tiver cara de id
const VALID_ID = /^[\w-]{8,64}$/;

export const AppLoggerModule = LoggerModule.forRoot({
  pinoHttp: {
    level: process.env.LOG_LEVEL ?? 'info',
    base: {
      service: 'orders-api',
      environment: process.env.APP_ENV ?? 'development',
    },
    genReqId: (request, response) => {
      const received = String(request.headers['x-request-id'] ?? '');
      const id = VALID_ID.test(received) ? received : randomUUID();
      response.setHeader('x-request-id', id); // o suporte pede este número ao cliente
      return id;
    },
    customProps: (request) => ({ request_id: request.id }),
    // Sem os cabeçalhos: é neles que moram o token e os cookies
    serializers: {
      req: (request) => ({ method: request.method, url: request.url.split('?')[0] }),
      res: (response) => ({ status: response.statusCode }),
    },
    redact: ['*.password', '*.token', '*.document'],
  },
});
```

```ts main.ts
import { NestFactory } from '@nestjs/core';
import { Logger } from 'nestjs-pino';
import { AppModule } from './app.module';

async function bootstrap() {
  const app = await NestFactory.create(AppModule, { bufferLogs: true });
  app.useLogger(app.get(Logger)); // o Logger do Nest passa a escrever pelo Pino
  app.enableShutdownHooks();
  await app.listen(3000);
}

void bootstrap();
```

```ts orders.service.ts
import { Injectable, Logger } from '@nestjs/common';

@Injectable()
export class OrdersService {
  private readonly logger = new Logger(OrdersService.name);

  async create(userId: string) {
    const startedAt = performance.now();
    const orderId = await this.save(userId);

    this.logger.log({
      event: 'order_created',
      orderId,
      userId,
      duration_ms: Math.round(performance.now() - startedAt),
      outcome: 'success',
    });
    return { orderId };
  }

  private async save(userId: string) {
    return `order-of-${userId}`;
  }
}
```

O service usa o `Logger` do próprio Nest. Se um dia o Pino sair, nenhum service muda.

## Preciso do Pino?

O `ConsoleLogger` do Nest já escreve JSON, com `new ConsoleLogger({ json: true })`, e também esconde campos com `redact`. Ele basta para começar. O Pino e o Winston compensam quando você quer o contexto da requisição pronto, vários destinos ou mais velocidade.

## Levando o id adiante

```ts payments.client.ts
import { Injectable } from '@nestjs/common';
import { PinoLogger } from 'nestjs-pino';

@Injectable()
export class PaymentsClient {
  constructor(private readonly logger: PinoLogger) {}

  async charge(orderId: string) {
    const { request_id: requestId } = this.logger.logger.bindings();

    return fetch(`${process.env.PAYMENTS_URL}/charges`, {
      method: 'POST',
      headers: {
        'content-type': 'application/json',
        ...(requestId && { 'x-request-id': requestId }),
      },
      body: JSON.stringify({ orderId }),
      signal: AbortSignal.timeout(5_000),
    });
  }
}
```

## Qual nível usar

| Nível | Quando | Alguém age? |
| --- | --- | --- |
| `error` | Algo falhou, e a operação não terminou | Sim |
| `warn` | Estranho, mas deu certo: segunda tentativa | Se repetir |
| `info` | Fatos do negócio | Não |
| `debug` | Detalhes, só ao investigar | Não |

Erro do **usuário** não é `error`. Uma senha errada é um dia normal.

## Erros comuns

### 1. Dado pessoal no log

Senha, token, CPF e cartão não podem estar lá. O log é copiado, exportado e lido por muita gente. Prefira escolher o que entra a tentar lembrar o que tirar.

### 2. Registrar e relançar em cada camada

O mesmo erro aparece quatro vezes. Registre **uma**, no [exception filter](/conceitos/filters-do-nestjs).

### 3. Gravar em arquivo dentro do container

O container morre, e o log vai junto. Escreva na saída padrão, e deixe a plataforma recolher.

### 4. Usar log como métrica

Contar linhas para saber a taxa de erro é caro e lento. Para isso existem [métricas](/conceitos/metricas-no-nestjs).
