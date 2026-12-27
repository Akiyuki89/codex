> [!definicao]
>
> O **OpenTelemetry** é um padrão aberto para medir programas. Ele desenha a **linha do tempo** de um pedido: cada etapa é uma barra, chamada **span**, com começo e fim. O conjunto se chama **trace**. A base está em [o que é OpenTelemetry](/conceitos/o-que-e-opentelemetry).

> [!analogia] O pit stop
>
> O carro para, e em segundos vinte mecânicos trocam tudo. Dizer “demorou quatro segundos” não ajuda a equipe. Com um **cronômetro por mecânico**, aparece a verdade: três pneus em dois segundos, e o traseiro esquerdo em quatro. É ali que se treina.

```animacao
pit-stop-nextjs
```

## Ligue

```bash
npm install @vercel/otel @opentelemetry/api @opentelemetry/sdk-logs \
  @opentelemetry/api-logs @opentelemetry/instrumentation
```

```ts instrumentation.ts
import { registerOTel } from "@vercel/otel";

export function register() {
  registerOTel({ serviceName: "restaurante" });
}
```

Apesar do nome, o pacote funciona em qualquer servidor. O endereço de quem recebe vai em uma variável de ambiente:

```bash
OTEL_EXPORTER_OTLP_ENDPOINT=http://localhost:4318 npm start
```

A porta 4318 é a padrão. O [Jaeger](/conceitos/jaeger-com-opentelemetry) escuta nela e mostra os traces em uma página.

## Meça uma função sua

O Next.js já cria spans para o pedido, o desenho e cada `fetch`. Para as suas funções, crie os seus:

```ts lib/medir.ts
import { trace } from "@opentelemetry/api";

export function medir<T>(nome: string, funcao: () => Promise<T>) {
  return trace.getTracer("restaurante").startActiveSpan(nome, async (span) => {
    try {
      return await funcao();
    } catch (erro) {
      span.recordException(erro as Error);
      throw erro;
    } finally {
      span.end(); // sem isto, a barra nunca aparece
    }
  });
}
```

```tsx app/pratos/page.tsx
import { Suspense } from "react";
import { connection } from "next/server";
import { buscarPratos } from "@/lib/cardapio";
import { medir } from "@/lib/medir";

async function Lista() {
  await connection();
  const pratos = await medir("buscar pratos", buscarPratos);
  return <p>{pratos.length} pratos</p>;
}

export default function Page() {
  return (
    <Suspense fallback={<p>Buscando…</p>}>
      <Lista />
    </Suspense>
  );
}
```

## O que chega ao coletor

Apontamos a saída para um programinha que só imprime o nome e a duração de cada span. Uma visita a `/pratos` gerou duas dezenas de spans. Estes são os três maiores:

```text
GET /pratos · 1039 ms
render route (app) /pratos · 1025 ms
buscar pratos · 1001 ms
```

A nossa função ocupou quase todo o tempo do pedido. É ali que vale mexer, com [cache](/conceitos/use-cache) ou com uma consulta melhor.

Os nomes que o Next.js usa mudam entre versões. Para ver mais etapas internas, ligue `NEXT_OTEL_VERBOSE=1`.

## Qual ferramenta para qual pergunta

| Pergunta | Use |
| --- | --- |
| Por que está lento **no meu computador**? | [Request Insights](/conceitos/depuracao-no-nextjs) |
| Por que está lento **em produção**? | OpenTelemetry |
| O que **quebrou**? | [onRequestError](/conceitos/instrumentation-no-nextjs) |
| O que a **pessoa** sentiu? | [useReportWebVitals](/conceitos/use-report-web-vitals) |

## Além do Next.js

A maior vantagem aparece quando há outros serviços. O trace leva um número no cabeçalho `traceparent`. Se a sua API em Go ou Java também usa OpenTelemetry, as barras dela entram na **mesma** linha do tempo.

## Erro comum: guardar tudo

Com muito movimento, gravar cada pedido custa caro. Guarde uma [amostra](/conceitos/amostragem-no-opentelemetry), como 10%, e todos os que deram erro. Essa regra costuma ficar no coletor.

> [!atencao] Dados pessoais no span
>
> É tentador anotar o e-mail da pessoa no span para achar depois. Esses dados passam a morar em mais um sistema, com outras regras de acesso. Anote o id interno.
