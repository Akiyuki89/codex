> [!definicao]
>
> **HTTP client** é o que a sua API usa para chamar **outra API**: frete, pagamento, mapa. Do outro lado há uma rede e um sistema que você não controla.

> [!analogia] Ligar para um número ocupado
>
> Você não fica com o telefone no ouvido para sempre. Desliga, espera um pouco e tenta de novo.
>
> Se continua ocupado, para de insistir e resolve de outro jeito. E se todo mundo rediscar no mesmo segundo, a linha não libera nunca.

## O que toda chamada externa precisa

| Precisa de | Sem isso |
| --- | --- |
| **Timeout** | O outro lado trava, e as suas requisições ficam presas com ele |
| **Cancelamento** | Você desistiu, mas a conexão continua ocupada |
| **Connection pooling** | Cada chamada paga de novo o custo de abrir uma conexão |
| **Retry**, só em falha transitória | Uma oscilação de um segundo vira erro para o cliente |
| **Circuit breaker**, quando couber | Você insiste em um serviço que já caiu |

## Qual cliente usar

| | `@nestjs/axios` | `@nestjs/http-client` |
| --- | --- | --- |
| **Classe** | `HttpService` | `HttpClient` |
| **Por baixo** | Axios | O `fetch` do Node |
| **Devolve** | Observable | Promise |
| **Timeout** | Você configura | Você configura |
| **Retry com backoff** | Você escreve | Já vem ligado |
| **Situação** | Continua disponível | Recomendado pela documentação atual |

Em um projeto que já usa Axios, não há pressa para trocar. Em um projeto novo, comece pelo segundo.

```bash
npm i @nestjs/http-client @nestjs/resilience
```

```ts freight.module.ts
import { Module } from '@nestjs/common';
import { HttpClientModule } from '@nestjs/http-client';
import { FreightController } from './freight.controller';
import { FreightService } from './freight.service';

@Module({
  imports: [
    HttpClientModule.registerAsync({
      useFactory: () => ({
        baseUrl: process.env.FREIGHT_API_URL!,
        headers: { authorization: `Bearer ${process.env.FREIGHT_API_TOKEN}` },
        timeout: '2s', // por tentativa
        retry: {
          attempts: 3, // no total, contando a primeira
          backoff: { delay: '200ms', factor: 2, maxDelay: '2s', jitter: 'full' },
        },
      }),
    }),
  ],
  controllers: [FreightController],
  providers: [FreightService],
})
export class FreightModule {}
```

O `fetch` do Node já reaproveita conexões. O pooling só pede configuração quando você precisa limitar quantas ficam abertas.

> [!atencao] O padrão é não ter timeout
>
> Isso vale para os dois clientes. Uma API lenta, sem limite de tempo, derruba a sua junto.

## Retry: tentar de novo, com critério

```fluxo
Tentativa: a chamada sai
Falha transitória: timeout, conexão recusada, 503
Backoff com jitter: espera cada vez mais, com um sorteio
Nova tentativa: até o limite
```

O **backoff** dá tempo para o outro lado respirar. O **jitter** sorteia a espera, para que mil clientes não voltem juntos:

```animacao
tempestade-de-retentativas
```

> [!sim] Tente de novo
>
> - Timeout e conexão recusada.
> - `502`, `503` e `504`.
> - `429`, respeitando o `Retry-After`.

> [!nao] Não tente de novo
>
> - Erro de validação: `400` e `422`.
> - `401` e `403`: a credencial não vai melhorar.
> - Operação não [idempotente](/conceitos/idempotencia) sem proteção.

Um `POST` que deu timeout **pode ter funcionado**. Repetir é cobrar duas vezes. Por isso o cliente não repete `POST` por conta própria. Se a API aceita uma chave de idempotência, envie a mesma em todas as tentativas:

```ts payments.service.ts
import { Injectable } from '@nestjs/common';
import { HttpClient } from '@nestjs/http-client';

@Injectable()
export class PaymentsService {
  constructor(private readonly http: HttpClient) {}

  async charge(orderId: string, amount: number) {
    const { data } = await this.http.post<{ id: string }>('/charges', {
      json: { orderId, amount },
      headers: { 'idempotency-key': `charge-${orderId}` }, // nunca um valor novo
      retry: { methods: ['POST'] },
    });

    return data;
  }
}
```

## Circuit breaker: parar de insistir

Se o serviço caiu, cada cliente seu espera três tentativas para ouvir um “não”. O [circuit breaker](/conceitos/circuit-breaker) conta as falhas e, a partir de um limite, recusa **na hora**, sem chamar ninguém. Depois de um tempo, deixa passar uma chamada de teste.

Aqui, cada camada tem uma função: o cliente cuida do timeout e do retry de cada tentativa, e a policy cuida do **prazo total** e do circuito.

```ts app.module.ts
import { Module } from '@nestjs/common';
import { ResilienceModule } from '@nestjs/resilience';
import { FreightModule } from './freight.module';
import { ResilienceMetrics } from './resilience.metrics';

@Module({
  imports: [
    ResilienceModule.forRoot({
      presets: {
        freight: {
          timeout: '5s', // a chamada inteira, com as tentativas
          circuitBreaker: {
            minimumCalls: 10,
            failureRateThreshold: 50, // abre com metade falhando
            openDuration: '30s',
          },
        },
      },
    }),
    FreightModule,
  ],
  providers: [ResilienceMetrics],
})
export class AppModule {}
```

```ts freight.service.ts
import { Injectable } from '@nestjs/common';
import { HttpClient, toHttpException } from '@nestjs/http-client';
import {
  CircuitOpenError,
  type ResiliencePolicy,
  ResilienceService,
} from '@nestjs/resilience';

export interface Quote {
  price: number;
  days: number;
  estimated: boolean;
}

@Injectable()
export class FreightService {
  private readonly policy: ResiliencePolicy;

  constructor(
    private readonly http: HttpClient,
    resilience: ResilienceService,
  ) {
    this.policy = resilience.preset('freight');
  }

  async quote(zipCode: string): Promise<Quote> {
    try {
      const { data } = await this.policy.execute(({ signal }) =>
        this.http.get<{ price: number; days: number }>('/quotes/:zipCode', {
          params: { zipCode }, // já vai codificado: nada de montar a URL na mão
          signal, // o prazo venceu: cancela a conexão
        }),
      );

      return { ...data, estimated: false };
    } catch (error) {
      // Circuito aberto: responde com a tabela fixa, sem esperar
      if (error instanceof CircuitOpenError) {
        return { price: 29.9, days: 10, estimated: true };
      }
      throw toHttpException(error); // 502 ou 504, e não um 500 genérico
    }
  }
}
```

```ts resilience.metrics.ts
import { Injectable, Logger } from '@nestjs/common';
import { ResilienceEvents } from '@nestjs/resilience';

@Injectable()
export class ResilienceMetrics {
  private readonly logger = new Logger('Resilience');

  constructor(events: ResilienceEvents) {
    // circuit-open, circuit-closed, timeout, circuit-rejected...
    events.events$.subscribe((event) =>
      this.logger.warn({ event: event.type, dependency: event.policy }),
    );
  }
}
```

O **fallback** precisa ser honesto: `estimated: true` avisa a tela que o preço é uma estimativa. Se não existe uma resposta alternativa que faça sentido, devolva o erro.

## Com Axios

Com o `HttpModule`, o timeout e o cancelamento são seus, e o retry também:

```ts freight-axios.service.ts
import { HttpService } from '@nestjs/axios';
import { Injectable } from '@nestjs/common';
import { isAxiosError } from 'axios';
import { firstValueFrom, retry, throwError, timer } from 'rxjs';

// Sem resposta, ou uma resposta que costuma passar
const isTransient = (error: unknown) =>
  isAxiosError(error) &&
  error.code !== 'ERR_CANCELED' &&
  (!error.response || [429, 502, 503, 504].includes(error.response.status));

@Injectable()
export class FreightAxiosService {
  constructor(private readonly http: HttpService) {}

  async quote(zipCode: string) {
    const url = `/quotes/${encodeURIComponent(zipCode)}`;
    const options = {
      timeout: 2_000, // por tentativa
      signal: AbortSignal.timeout(5_000), // a chamada inteira
    };

    const { data } = await firstValueFrom(
      this.http.get<{ price: number; days: number }>(url, options).pipe(
        retry({
          count: 2,
          delay: (error, attempt) =>
            isTransient(error)
              ? timer(Math.random() * 200 * 2 ** (attempt - 1)) // backoff com jitter
              : throwError(() => error),
        }),
      ),
    );

    return data;
  }
}
```

A `baseURL` e o token ficam no `HttpModule.register()`, como no outro cliente.

## Erros comuns

### 1. Retry em todas as camadas

Três tentativas no gateway, três na API e três no cliente dão 27 chamadas em um serviço que já está caindo. Escolha **uma** camada.

### 2. Só o timeout por tentativa

Três tentativas de 2 segundos, mais as esperas, passam de 6. Defina também o prazo total.

### 3. Um circuito para tudo

O frete caiu, e o pagamento parou junto. Use um circuito por dependência.

### 4. Confiar na resposta

O tipo no `get<Quote>` não confere nada em tempo de execução. Valide o que veio de fora, como faz com o que vem do usuário.

### 5. Chamar a API dentro da transação

A conexão do banco fica presa esperando a rede. Chame antes, ou depois do commit.
