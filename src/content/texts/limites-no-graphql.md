> [!definicao]
>
> No REST, cada rota tem um custo conhecido. No GraphQL, o cliente **monta** a consulta, então o servidor precisa **limitar o tamanho** dela.

> [!analogia] O rodízio com regras
>
> "Coma à vontade" funciona porque há **regras**: um prato por vez, duas horas de mesa, sem levar para casa. Sem elas, uma pessoa esvazia a cozinha.

## A consulta que cresce sozinha

```animacao
a-consulta-que-explode
```

```graphql
query {
  autor(id: "1") {
    livros { autor { livros { autor { livros { titulo } } } } }
  }
}
```

Autor tem livros, que têm autor, que tem livros… Com 50 itens por lista, três voltas são **125.000** livros. E ela é **válida**.

## As cinco travas

| Trava | Impede |
| --- | --- |
| **Teto de lista** | `primeiros: 1000000` |
| **Profundidade** | Voltas sem fim |
| **Custo** | Consulta larga e funda ao mesmo tempo |
| **Tokens** | Textos enormes e centenas de aliases |
| **Tempo** | O que escapou das outras |

## Tokens e profundidade

```ts servidor.ts
import { ApolloServer } from "@apollo/server";
import { GraphQLError, Kind, type SelectionSetNode, type ValidationRule } from "graphql";

function profundidadeMaxima(limite: number): ValidationRule {
  return (contexto) => {
    const medir = (selecao: SelectionSetNode, nivel: number, visitados: string[]): number => {
      if (nivel > limite) return nivel;
      return Math.max(
        ...selecao.selections.map((no) => {
          if (no.kind === Kind.FIELD) {
            return no.selectionSet ? medir(no.selectionSet, nivel + 1, visitados) : nivel;
          }
          if (no.kind === Kind.INLINE_FRAGMENT) return medir(no.selectionSet, nivel, visitados);
          const nome = no.name.value;
          const fragmento = contexto.getFragment(nome);
          if (!fragmento || visitados.includes(nome)) return nivel;
          return medir(fragmento.selectionSet, nivel, [...visitados, nome]);
        }),
      );
    };
    return {
      OperationDefinition(no) {
        if (medir(no.selectionSet, 1, []) > limite) {
          contexto.reportError(
            new GraphQLError(`Consulta profunda demais: o limite é ${limite}`, { nodes: no }),
          );
        }
      },
    };
  };
}

const servidor = new ApolloServer({
  schema,
  parseOptions: { maxTokens: 1000 },
  validationRules: [profundidadeMaxima(8)],
});
```

## Custo

O `graphql-query-complexity` soma pontos por campo e **multiplica** pelo tamanho da lista:

```ts plugin-de-custo.ts
import type { ApolloServerPlugin } from "@apollo/server";
import { GraphQLError } from "graphql";
import { getComplexity, simpleEstimator } from "graphql-query-complexity";

const LIMITE = 1000;

export const limitarCusto: ApolloServerPlugin = {
  async requestDidStart({ schema }) {
    return {
      async didResolveOperation({ request, document }) {
        const custo = getComplexity({
          schema,
          query: document,
          operationName: request.operationName ?? undefined,
          variables: request.variables ?? {},
          estimators: [
            ({ args, childComplexity }) => 1 + childComplexity * (args.primeiros ?? 1),
            simpleEstimator({ defaultComplexity: 1 }),
          ],
        });
        if (custo > LIMITE) {
          throw new GraphQLError(`Consulta cara demais: ${custo} de ${LIMITE}`, {
            extensions: { code: "CONSULTA_CARA", http: { status: 400 } },
          });
        }
      },
    };
  },
};
```

Pedir 50 livros, cada um com 50 livros do mesmo autor, passa de **2.500** pontos e nem começa.

> [!atencao] Uma requisição não é uma ação
>
> No teste, **30 tentativas de login** com aliases passaram como uma requisição só. Conte as tentativas **dentro** da regra de login, por usuário e por IP, e some o [custo](/conceitos/rate-limiting-e-helmet) no limite de uso.

> [!sim] Tempo máximo
>
> Configure o limite **no banco** (`statement_timeout` no PostgreSQL) e no proxy. Assim, nada fica rodando para um cliente que já foi embora.
