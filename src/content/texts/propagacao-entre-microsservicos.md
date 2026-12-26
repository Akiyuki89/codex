> [!definicao]
>
> **Propagar** é levar o contexto do trace de um processo para o outro. Quem envia **injeta** o contexto na mensagem. Quem recebe **extrai**.

> [!analogia] A etiqueta que acompanha o pacote
>
> Na troca de caminhão, o código de rastreio vai **colado na caixa**. Se alguém tirar a etiqueta, o segundo caminhão começa um rastreio novo, e você perde a ligação entre os dois trechos.

```animacao
etiqueta-na-caixa
```

## No HTTP, vem pronto

Com a instrumentação ligada, o serviço de pagamentos recebeu isto sem nenhuma linha extra:

```http
POST /pagamentos HTTP/1.1
traceparent: 00-7326aa19d54a7c5675a0ac91b48094c1-7eb2f92dd25b94d0-01
```

## Em filas, você ajuda

Para RabbitMQ, Kafka e SQS há instrumentações prontas. Em uma fila própria, faça à mão:

```ts publicar.ts
import { context, propagation, SpanKind, trace } from "@opentelemetry/api";

const tracer = trace.getTracer("loja.fila");
type Mensagem = { corpo: unknown; cabecalhos: Record<string, string> };
declare function enviar(m: Mensagem): Promise<void>;

export function publicar(corpo: unknown) {
  return tracer.startActiveSpan(
    "send pedidos",
    { kind: SpanKind.PRODUCER },
    async (span) => {
      const mensagem: Mensagem = { corpo, cabecalhos: {} };
      propagation.inject(context.active(), mensagem.cabecalhos);
      try {
        await enviar(mensagem);
      } finally {
        span.end();
      }
    },
  );
}
```

```ts consumir.ts
import { propagation, ROOT_CONTEXT, SpanKind, trace } from "@opentelemetry/api";

const tracer = trace.getTracer("loja.fila");
type Mensagem = { corpo: unknown; cabecalhos: Record<string, string> };
declare function processar(corpo: unknown): Promise<void>;

export function consumir(mensagem: Mensagem) {
  const origem = propagation.extract(ROOT_CONTEXT, mensagem.cabecalhos);
  return tracer.startActiveSpan(
    "process pedidos",
    { kind: SpanKind.CONSUMER },
    origem,
    async (span) => {
      try {
        await processar(mensagem.corpo);
      } finally {
        span.end();
      }
    },
  );
}
```

## Quando o lote tem vários pais

Um consumidor pegou 50 mensagens de uma vez, de 50 traces diferentes. Quem é o pai? **Nenhum.** Nesse caso, crie um span novo com **links** para todos:

```ts
import { propagation, ROOT_CONTEXT, trace } from "@opentelemetry/api";

declare const mensagens: { cabecalhos: Record<string, string> }[];

const links = mensagens
  .map((m) => propagation.extract(ROOT_CONTEXT, m.cabecalhos))
  .map((ctx) => trace.getSpanContext(ctx))
  .filter((c) => c !== undefined)
  .map((context) => ({ context }));

trace.getTracer("loja.fila").startSpan("process lote", { links, root: true }).end();
```

> [!atencao] O mesmo formato dos dois lados
>
> O padrão é o **W3C Trace Context**, com o cabeçalho `traceparent`. Se um sistema antigo usa B3, do Zipkin, configure os dois: `OTEL_PROPAGATORS=tracecontext,baggage,b3`.
