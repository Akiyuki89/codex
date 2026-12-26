> [!definicao]
>
> Em uma API REST, o gráfico por rota já conta a história. No GraphQL, tudo aparece como **uma rota só**. A unidade certa é o **nome da operação**.

> [!analogia] A conta de luz do prédio
>
> Uma conta só, para todos os apartamentos, não mostra quem deixou o ar ligado. É preciso um **relógio por apartamento**. O nome da operação é o relógio.

## O que medir

| Medida | Agrupada por | Responde |
| --- | --- | --- |
| Latência (p50, p95, p99) | Operação | O que está lento? |
| Taxa de erro | Operação e código | O que está quebrado? |
| Custo e consultas ao banco | Operação | O que pesa mais? |
| Uso | Tipo e campo | O que dá para [remover](/conceitos/evolucao-do-schema)? |

## Um plugin que mede

```ts plugin-de-metricas.ts
import type { ApolloServerPlugin } from "@apollo/server";
import { Histogram } from "prom-client";

const duracao = new Histogram({
  name: "graphql_operacao_segundos",
  help: "Duração das operações GraphQL",
  labelNames: ["operacao", "tipo", "resultado"],
  buckets: [0.01, 0.05, 0.1, 0.3, 1, 3],
});

export const medirOperacoes: ApolloServerPlugin = {
  async requestDidStart() {
    const inicio = performance.now();
    return {
      async willSendResponse({ operation, operationName, response }) {
        const corpo = response.body;
        const comErro = corpo.kind === "single" && Boolean(corpo.singleResult.errors?.length);
        duracao.observe(
          {
            operacao: operation ? (operationName ?? "anonima") : "invalida",
            tipo: operation?.operation ?? "nenhum",
            resultado: comErro ? "erro" : "ok",
          },
          (performance.now() - inicio) / 1000,
        );
      },
    };
  },
};
```

> [!atencao] O nome vem do cliente
>
> Em API pública, alguém pode mandar **um nome diferente por requisição** e lotar o Prometheus. Use só nomes de uma lista conhecida e agrupe o resto em "outras".

## Tracing

A instrumentação do OpenTelemetry para `graphql` cria um *span* por etapa e por resolver. O **N+1** fica visível: uma escada de dezenas de consultas iguais.

- Crie span só para os **resolvers que buscam** algo. Um por campo simples só faz barulho (opção `ignoreTrivialResolveSpans`).
- Passe o **id de correlação** adiante nas chamadas a outros serviços.

Confira se a instrumentação já aceita a sua versão do `graphql`: elas costumam demorar um pouco para acompanhar uma versão grande.

## O que vai para o log

| Registre | Não registre |
| --- | --- |
| Nome da operação e hash da consulta | Variáveis inteiras (têm senha e CPF) |
| `requestId`, usuário e tenant | O token |
| Código do erro e o caminho do campo | A resposta completa |

> [!sim] O primeiro painel
>
> Uma tabela com as **dez operações** de maior tempo total (duração × quantidade). Quase sempre, duas ou três explicam a maior parte da carga.
