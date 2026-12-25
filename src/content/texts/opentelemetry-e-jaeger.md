## O que é observabilidade?

> [!definicao]
>
> **Observabilidade** é conseguir entender o que acontece **dentro** do sistema a partir do que ele emite. São três sinais: logs, métricas e traces.

- **Métricas:** números ao longo do tempo. Mostram **que** há um problema.
- **Traces:** o caminho de uma requisição. Mostram **onde** ele está.
- **Logs:** os detalhes de cada evento. Mostram **por que** aconteceu.

## Quem faz o quê

### OpenTelemetry

O **padrão aberto** para gerar e enviar os sinais. Ele não guarda nem mostra nada.

### Jaeger

A ferramenta que **recebe, guarda e exibe** os traces.

---

```fluxo
Aplicação com OpenTelemetry
Envia por OTLP
Jaeger guarda e mostra
```

Como o código só conhece o OpenTelemetry, dá para trocar o Jaeger por Grafana Tempo ou Datadog sem mexer na aplicação.

## Dois termos

- **Span:** um trecho do trabalho, com começo, fim e atributos. Uma consulta ao banco é um span.
- **Trace:** o conjunto de spans de uma requisição, mesmo que ela passe por vários serviços.

## Na prática

### 1. Suba o Jaeger

```bash
docker run --rm -p 16686:16686 -p 4318:4318 jaegertracing/jaeger
```

A tela fica em `http://localhost:16686`. A porta 4318 recebe os dados.

### 2. Instale os pacotes

```bash
npm i @opentelemetry/api @opentelemetry/sdk-node \
  @opentelemetry/auto-instrumentations-node \
  @opentelemetry/exporter-trace-otlp-http
```

### 3. Configure

```js instrumentation.mjs
import {
  getNodeAutoInstrumentations,
} from "@opentelemetry/auto-instrumentations-node";
import { OTLPTraceExporter } from "@opentelemetry/exporter-trace-otlp-http";
import { NodeSDK } from "@opentelemetry/sdk-node";

const sdk = new NodeSDK({
  serviceName: "pedidos",
  // Envia para http://localhost:4318, ou para OTEL_EXPORTER_OTLP_ENDPOINT
  traceExporter: new OTLPTraceExporter(),
  instrumentations: [getNodeAutoInstrumentations()],
});

sdk.start();

// Envia o que ainda está na memória antes de sair
process.on("SIGTERM", () => sdk.shutdown());
```

### 4. Execute

```bash CommonJS
node --import ./instrumentation.mjs app.js
```

```bash ES Modules
node --experimental-loader=@opentelemetry/instrumentation/hook.mjs \
  --import ./instrumentation.mjs app.js
```

---

> [!atencao] A ordem importa
>
> A instrumentação precisa carregar **antes** da aplicação, porque ela modifica o `http`, o Express e o driver do banco no momento em que são importados. Por isso, entra pela linha de comando, e não por um `import` no meio do código.

Só com isso, você já vê as requisições recebidas, as chamadas a outros serviços e as consultas ao banco. O identificador segue no cabeçalho `traceparent`, e o próximo serviço continua o mesmo trace.

## Seus próprios spans

A parte automática não conhece as suas regras. Marque os trechos importantes:

```js
import { SpanStatusCode, trace } from "@opentelemetry/api";

const tracer = trace.getTracer("pedidos");

export function calcularFrete(pedido) {
  return tracer.startActiveSpan("calcular-frete", async (span) => {
    try {
      span.setAttribute("pedido.itens", pedido.itens.length);
      return await consultarTransportadora(pedido);
    } catch (erro) {
      span.recordException(erro);
      span.setStatus({ code: SpanStatusCode.ERROR });
      throw erro;
    } finally {
      span.end(); // sem isto, o span nunca é enviado
    }
  });
}
```

## Ligando o trace ao log

A instrumentação automática já inclui o Pino e o Winston. Cada linha de log escrita durante uma requisição ganha o `trace_id`:

```json
{"level":30,"trace_id":"cc42a0e84c8598dd9bbd7ce678c58945","msg":"pedido criado"}
```

Achou um erro no log? Copie o `trace_id` e abra a requisição inteira no Jaeger.

## Em produção

- **Amostragem:** guardar todos os traces custa caro. Guarde uma parte, como 10%, com `OTEL_TRACES_SAMPLER=parentbased_traceidratio` e `OTEL_TRACES_SAMPLER_ARG=0.1`.
- **Collector:** em vez de cada serviço enviar direto, passe por um [OpenTelemetry Collector](/conceitos/opentelemetry-collector). Ele filtra, agrupa e escolhe o destino.
- **Dados sensíveis:** atributos também são guardados. Nada de senhas ou documentos.
- **Alertas:** trace serve para investigar. Quem avisa que algo está errado são as **métricas**.

## Resumo

1. **OpenTelemetry gera, Jaeger mostra.**
2. **Carregue a instrumentação primeiro**, pela linha de comando.
3. **Crie spans nos pontos importantes** do negócio e sempre os encerre.
4. **Leve o `trace_id` para os logs**, para ir de um ao outro.

Para se aprofundar: [Rastreamento distribuído](/conceitos/rastreamento-distribuido) e [Logs, métricas e traces](/conceitos/logs-metricas-e-traces).
