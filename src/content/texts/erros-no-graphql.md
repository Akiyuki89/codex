> [!definicao]
>
> No GraphQL, um campo pode falhar e o resto **continuar**. A resposta traz o que deu certo em `data` e o que deu errado em `errors`.

> [!analogia] O pedido que veio quase todo
>
> Faltou a sobremesa. O garçom traz os outros pratos e **avisa** do que faltou. Não faz sentido cancelar o almoço inteiro.

## Resposta parcial

```json
{
  "data": {
    "livro": { "titulo": "Dom Casmurro", "avaliacoes": null }
  },
  "errors": [
    {
      "message": "Serviço de avaliações fora do ar",
      "path": ["livro", "avaliacoes"],
      "extensions": { "code": "AVALIACOES_INDISPONIVEIS" }
    }
  ]
}
```

| Campo | O que diz |
| --- | --- |
| `message` | Texto para quem desenvolve |
| `path` | **Onde** falhou |
| `extensions.code` | O código para o programa decidir |

## O status HTTP engana

Resultados do Apollo Server 6, respondendo em `application/json`:

| Situação | Status | Código |
| --- | --- | --- |
| Texto mal escrito | 400 | `GRAPHQL_PARSE_FAILED` |
| Campo que não existe | 400 | `GRAPHQL_VALIDATION_FAILED` |
| Variável com tipo errado | 400 | `BAD_USER_INPUT` |
| Um resolver falhou | **200** | O que você definir, ou `INTERNAL_SERVER_ERROR` |

> [!nao] Olhar só o status
>
> `if (resposta.ok)` deixa passar uma resposta com erro. Sempre confira `errors`.

## Lançando com código

```ts
import { GraphQLError } from "graphql";

throw new GraphQLError("Faça login para continuar", {
  extensions: { code: "UNAUTHENTICATED", http: { status: 401 } },
});
```

O `http.status` é opcional e específico do Apollo: muda o status da resposta.

> [!atencao] Um campo que falha pode levar outros
>
> Se ele for obrigatório (`!`), o `null` **sobe** e apaga o objeto em volta. É o assunto de [null e non-null](/conceitos/null-e-non-null-no-graphql).
