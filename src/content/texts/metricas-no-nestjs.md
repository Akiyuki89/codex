> [!definicao]
>
> **Métrica** é um número medido ao longo do tempo. O log conta o que houve com **um** pedido. A métrica conta como estão **todos**.

> [!analogia] O painel do carro
>
> Ele não explica o motor. Mostra a velocidade, a temperatura e o combustível, e isso basta para saber se você deve parar.

## O que medir

Dois roteiros curtos cobrem quase tudo.

**RED**, para o que atende alguém, como a sua API:

| | Pergunta |
| --- | --- |
| **R**ate | Quantas requisições por segundo? |
| **E**rrors | Quantas falham? |
| **D**uration | Quanto demoram? |

**USE**, para o que é consumido, como CPU, disco e [pool de conexões](/conceitos/connection-pooling):

| | Pergunta |
| --- | --- |
| **U**tilization | Quanto está em uso? |
| **S**aturation | Há fila esperando? |
| **E**rrors | Algo falhou? |

## Os três tipos

| Tipo | Como se move | Exemplo |
| --- | --- | --- |
| **Counter** | Só sobe | Requisições atendidas |
| **Gauge** | Sobe e desce | Conexões abertas agora |
| **Histogram** | Conta por faixa | Duração das respostas |

### Por que histograma, e não média

```animacao
media-esconde-a-cauda
```

A média esconde a cauda. O histograma guarda quantas respostas caíram em cada faixa, e delas o Prometheus estima o p99. E ele soma bem entre réplicas: a média das médias não quer dizer nada.

## Na prática

```bash
npm i prom-client
```

```ts metrics.ts
import { collectDefaultMetrics, Histogram, Registry } from 'prom-client';

export const registry = new Registry();
// Já vêm prontas: heap, CPU, event loop, garbage collector
collectDefaultMetrics({ register: registry });

export const httpDuration = new Histogram({
  name: 'http_request_duration_seconds',
  help: 'Duração das requisições HTTP',
  labelNames: ['method', 'route', 'status'] as const,
  // Uma das faixas precisa ser o seu objetivo: aqui, 0,5 s
  buckets: [0.01, 0.05, 0.1, 0.25, 0.5, 1, 2.5, 5],
  registers: [registry],
});
```

```ts metrics.middleware.ts
import { Injectable, type NestMiddleware } from '@nestjs/common';
import type { NextFunction, Request, Response } from 'express';
import { httpDuration } from './metrics';

@Injectable()
export class MetricsMiddleware implements NestMiddleware {
  use(request: Request, response: Response, next: NextFunction) {
    const stop = httpDuration.startTimer();

    response.once('finish', () => {
      stop({
        method: request.method,
        // O molde da rota, /orders/:id, e nunca o endereço com o id
        route: (request.route as { path?: string } | undefined)?.path ?? 'unknown',
        status: String(response.statusCode),
      });
    });
    next();
  }
}
```

```ts metrics.module.ts
import {
  Controller,
  Get,
  Header,
  type MiddlewareConsumer,
  Module,
  type NestModule,
} from '@nestjs/common';
import { registry } from './metrics';
import { MetricsMiddleware } from './metrics.middleware';

@Controller('metrics')
class MetricsController {
  @Get()
  @Header('Content-Type', registry.contentType)
  read() {
    return registry.metrics();
  }
}

@Module({ controllers: [MetricsController] })
export class MetricsModule implements NestModule {
  configure(consumer: MiddlewareConsumer) {
    consumer.apply(MetricsMiddleware).forRoutes('*path');
  }
}
```

Por que um middleware, e não um interceptor? Porque ele também conta o que o [guard](/conceitos/guards-do-nestjs) recusou. O interceptor nem chega a rodar nesses casos.

> [!atencao] Não deixe `/metrics` aberto na internet
>
> Ele conta o seu volume, as suas rotas e as suas versões. Libere só na rede interna, ou em outra porta.

## As perguntas em PromQL

```text
# Rate
sum(rate(http_request_duration_seconds_count[5m]))

# Errors: proporção de respostas 5xx
sum(rate(http_request_duration_seconds_count{status=~"5.."}[5m]))
  / sum(rate(http_request_duration_seconds_count[5m]))

# Duration: p99 por rota
histogram_quantile(0.99,
  sum by (le, route) (rate(http_request_duration_seconds_bucket[5m])))
```

## SLI e SLO

O **SLI** é o que você mede. O **SLO** é o que você promete a si mesmo. A diferença entre os três nomes está em [SLI, SLO e SLA](/conceitos/sli-slo-sla).

> [!dominio] Um SLO completo
>
> **99,9%** das requisições válidas respondem sem erro, em menos de **500 ms**, em uma janela de **30 dias**.

O 0,1% que sobra é o **error budget**: em 10 milhões de requisições, 10 mil podem falhar. Sobrou orçamento? Lance mais rápido. Acabou? Pare de lançar e cuide da estabilidade.

## Erros comuns

### 1. Id do usuário como label

Cada combinação de labels é uma série nova na memória do Prometheus. Um milhão de usuários são um milhão de séries, e ele cai. Id vai no **log**.

### 2. Medir só o que é técnico

CPU em 30% e nenhuma venda há uma hora: o painel está verde, e o negócio, parado. Meça também os pedidos criados.

### 3. Faixas que não combinam com o objetivo

Se o seu SLO é 500 ms e não há uma faixa em 0,5, a conta é um chute.
