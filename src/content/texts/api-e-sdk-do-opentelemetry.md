> [!definicao]
>
> A **API** é o conjunto de funções que o código chama. O **SDK** é a implementação que transforma essas chamadas em dados e os envia.

> [!analogia] A tomada e a usina
>
> O abajur só conhece a **tomada**. Ele não sabe se a energia vem de hidrelétrica ou de placa solar.
>
> A API é a tomada. O SDK é a usina que alguém ligou do outro lado. Sem usina, o abajur continua inteiro: só não acende.

```animacao
tomada-e-usina
```

## Por que separar

Imagine uma biblioteca de pagamentos usada por cem empresas. Ela quer criar spans, mas não pode escolher **para onde** cada empresa envia.

```ts biblioteca.ts
import { trace } from "@opentelemetry/api"; // só a API

const tracer = trace.getTracer("minha-lib-de-pagamento", "2.1.0");

export async function cobrar(valor: number) {
  return tracer.startActiveSpan("cobrar", async (span) => {
    span.setAttribute("pagamento.valor", valor);
    span.end();
  });
}
```

Se a aplicação ligou um SDK, o span existe. Se não ligou, a mesma linha **não faz nada**.

## O que o SDK decide

```ramos
SDK
Recurso -> quem está falando
Amostragem -> o que vale a pena guardar
Processador -> agrupa em lotes
Exporter -> para onde vai
Propagador -> como o contexto viaja
```

## Resource: quem está falando

Sem identidade, todo mundo aparece como `unknown_service`. Defina pelo menos estes:

```bash
export OTEL_SERVICE_NAME=pedidos
export OTEL_RESOURCE_ATTRIBUTES="service.version=1.4.0,\
deployment.environment.name=producao"
```

| Atributo | Responde |
| --- | --- |
| `service.name` | Qual serviço? |
| `service.version` | Qual versão? |
| `deployment.environment.name` | Produção ou homologação? |
| `service.instance.id` | Qual das cópias? |

> [!nao] Importar o SDK no meio do código de negócio
>
> O SDK aparece em **um arquivo**, o da partida. No resto da aplicação, só `@opentelemetry/api`.
