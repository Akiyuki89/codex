> [!definicao]
>
> Separe os erros em dois grupos: os **previstos**, que fazem parte do negócio, e os **inesperados**, que são defeitos ou quedas.

> [!analogia] O médico e o paciente
>
> "Volte em jejum" é um resultado previsto, dito com clareza. Se o **aparelho queimou**, o paciente ouve "tivemos um problema, remarcamos", e a ficha técnica vai para a **manutenção**.

## Onde cada um vai

| Tipo | Exemplo | Caminho |
| --- | --- | --- |
| **Previsto** | E-mail em uso, sem estoque | [Union no retorno](/conceitos/retorno-de-mutations) |
| **De acesso** | Sem login, sem permissão | `errors`, com código padronizado |
| **Inesperado** | Banco fora, defeito no código | Log completo + "Erro interno" |

Uma lista curta de códigos já resolve: `UNAUTHENTICATED`, `FORBIDDEN`, `NOT_FOUND`, `BAD_USER_INPUT` e `INTERNAL_SERVER_ERROR`.

## Não deixe vazar

> [!nao] Mensagem do banco na tela
>
> Em produção, o Apollo Server retira a *stack trace*, mas **mantém a mensagem** original. Um `Error("conexão recusada em db-interno:5432")` chega inteiro ao cliente.

```ts servidor.ts
import { ApolloServer } from "@apollo/server";

const servidor = new ApolloServer({
  schema,
  formatError: (formatado) =>
    formatado.extensions?.code === "INTERNAL_SERVER_ERROR"
      ? { message: "Erro interno", extensions: { code: "INTERNAL_SERVER_ERROR" } }
      : formatado,
});
```

Todo erro que não é um `GraphQLError` seu recebe esse código. Por isso o filtro funciona. No Yoga, esse comportamento já vem ligado.

## Registre o original

O log precisa do que o cliente não viu:

```ts plugin-de-erros.ts
import type { ApolloServerPlugin } from "@apollo/server";
import { unwrapResolverError } from "@apollo/server/errors";

export const registrarErros: ApolloServerPlugin<Contexto> = {
  async requestDidStart() {
    return {
      async didEncounterErrors({ errors, operationName, contextValue }) {
        for (const erro of errors) {
          if (erro.extensions.code === "REQUEST_ABORTED") continue;
          logger.error({
            operacao: operationName,
            campo: erro.path?.join("."),
            codigo: erro.extensions.code ?? "INTERNAL_SERVER_ERROR",
            requestId: contextValue?.requestId,
            usuarioId: contextValue?.usuario?.id,
            erro: unwrapResolverError(erro),
          });
        }
      },
    };
  },
};
```

O código vem vazio quando o erro não é um `GraphQLError` seu: o Apollo só o preenche depois, na resposta. Por isso o `??`.

`unwrapResolverError` devolve o erro **original**, com a pilha de onde ele nasceu. `REQUEST_ABORTED` é só o cliente que desistiu.

> [!sim] Mande o requestId ao cliente
>
> Com ele na tela de erro, o suporte acha a linha do log em segundos.
