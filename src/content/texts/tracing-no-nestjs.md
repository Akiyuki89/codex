> [!definicao]
>
> **Tracing** é o registro do **caminho** de uma requisição: por onde passou e quanto tempo gastou em cada trecho. Cada trecho é um **span**. O conjunto é o **trace**.

> [!analogia] O rastreio da encomenda
>
> “Chegou com três dias de atraso” não ajuda.
>
> “Ficou dois dias e meio parada em Cajamar” mostra exatamente onde reclamar.

## O que ele mostra

```animacao
onde-foi-o-tempo
```

O log diz **que** demorou. O trace diz **onde**. A teoria está em [rastreamento distribuído](/conceitos/rastreamento-distribuido). Aqui, como ligar no Nest.

## OpenTelemetry

É o padrão aberto. Você instrumenta uma vez e envia para onde quiser: Jaeger, Grafana Tempo, Datadog. Trocar de ferramenta não mexe no código.

```bash
npm i @opentelemetry/api @opentelemetry/sdk-node \
  @opentelemetry/auto-instrumentations-node \
  @opentelemetry/exporter-trace-otlp-http
```

```ts instrumentation.ts
import {
  getNodeAutoInstrumentations,
} from '@opentelemetry/auto-instrumentations-node';
import { OTLPTraceExporter } from '@opentelemetry/exporter-trace-otlp-http';
import { NodeSDK } from '@opentelemetry/sdk-node';

export const otelSdk = new NodeSDK({
  serviceName: 'orders-api',
  traceExporter: new OTLPTraceExporter(), // lê OTEL_EXPORTER_OTLP_ENDPOINT
  instrumentations: [
    getNodeAutoInstrumentations({
      '@opentelemetry/instrumentation-fs': { enabled: false }, // só faz barulho
    }),
  ],
});

otelSdk.start();
```

```ts tracing.shutdown.ts
import { Injectable, type OnApplicationShutdown } from '@nestjs/common';
import { otelSdk } from './instrumentation';

// Um provider do AppModule: envia o que ainda está na memória antes de sair
@Injectable()
export class TracingShutdown implements OnApplicationShutdown {
  onApplicationShutdown() {
    return otelSdk.shutdown();
  }
}
```

Ele precisa carregar **antes** de todo o resto, porque troca o `http` e o `pg` no momento em que são importados. Por isso, vai na linha de comando:

```bash
# Um lugar para ver os traces: http://localhost:16686
docker run --rm -p 16686:16686 -p 4318:4318 jaegertracing/jaeger

# Build em ES modules, o padrão do Nest 12
node --experimental-loader=@opentelemetry/instrumentation/hook.mjs \
  --import ./dist/instrumentation.js dist/main.js
```

Só com isso, você já vê as requisições que entram, as consultas ao banco e as chamadas a outros serviços. O id segue no cabeçalho `traceparent`, e o serviço seguinte continua o mesmo trace.

> [!atencao] O Nest 12 ainda não aparece por dentro
>
> O pacote do OpenTelemetry para o Nest suporta versões **abaixo da 12**. Hoje, o trace mostra o HTTP e o banco, mas não o controller. Os seus services também não aparecem sozinhos, em versão nenhuma: crie os spans que importam.

## O seu próprio span

```ts pricing.service.ts
import { Injectable } from '@nestjs/common';
import { SpanStatusCode, trace } from '@opentelemetry/api';

const tracer = trace.getTracer('orders-api');

@Injectable()
export class PricingService {
  quote(items: { price: number; quantity: number }[]) {
    return tracer.startActiveSpan('pricing.quote', async (span) => {
      try {
        span.setAttribute('cart.items', items.length);
        return await this.calculate(items);
      } catch (error) {
        span.recordException(error as Error);
        span.setStatus({ code: SpanStatusCode.ERROR });
        throw error;
      } finally {
        span.end(); // sem isto, o span nunca aparece
      }
    });
  }

  private async calculate(items: { price: number; quantity: number }[]) {
    if (items.length === 0) throw new Error('Carrinho vazio');
    return items.reduce((sum, item) => sum + item.price * item.quantity, 0);
  }
}
```

| Merece um span | Não merece |
| --- | --- |
| Cotar o frete | Formatar uma data |
| Gerar o PDF | Um `map` de dez itens |
| Processar um trabalho da fila | Cada método do service |

Um trace com 400 spans é tão ilegível quanto nenhum.

## Guardar todos?

Sai caro. A **amostragem** escolhe quais ficam:

- **No início:** sorteia, por exemplo, 10%. É simples, mas pode perder justamente o que falhou.
- **No fim:** o [Collector](/conceitos/opentelemetry-collector) espera o trace acabar e guarda todos os lentos e os com erro, mais uma amostra do resto.

```bash
OTEL_TRACES_SAMPLER=parentbased_traceidratio
OTEL_TRACES_SAMPLER_ARG=0.1
```

> [!atencao] Os últimos segundos se perdem
>
> Os spans saem em lotes. Sem o `TracingShutdown` e o `enableShutdownHooks()`, o processo morre com o lote na mão, e o trace da falha que derrubou tudo é justamente o que falta.

## Erros comuns

### 1. Importar a instrumentação no meio do `main.ts`

Quando ela carrega, o `http` já foi importado. Nenhum erro aparece, e nenhum trace também.

### 2. Dado pessoal no atributo

O trace é tão exposto quanto o log. Ponha o `order.id`, não o e-mail.

### 3. Perder o caminho na fila

O trabalho roda depois, em outro processo. Leve o `traceparent` junto na mensagem, ou o trace termina ali.
