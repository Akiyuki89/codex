> [!definicao]
>
> Toda operação passa por três etapas: **parse** (ler), **validate** (conferir) e **execute** (executar).

> [!analogia] O caminho da comanda
>
> O garçom primeiro vê se dá para **ler a letra**. Depois confere se **tudo existe no cardápio**. Só então a cozinha trabalha, e cada cozinheiro faz a sua parte do prato.

## As etapas

```animacao
caminho-da-consulta
```

| Etapa | Pergunta | Se falhar |
| --- | --- | --- |
| **Parse** | O texto está bem escrito? | `GRAPHQL_PARSE_FAILED` |
| **Validate** | Esses campos existem no schema? | `GRAPHQL_VALIDATION_FAILED` |
| **Execute** | Qual é o valor de cada campo? | O campo vira `null` e entra em `errors` |

Nas duas primeiras, **nenhum resolver roda**. Pedir um campo que não existe devolve:

```json
{
  "errors": [
    {
      "message": "Cannot query field \"tituloo\" on type \"Livro\". Did you mean \"titulo\"?",
      "extensions": { "code": "GRAPHQL_VALIDATION_FAILED" }
    }
  ]
}
```

## As quatro peças

| Peça | O que é |
| --- | --- |
| [**Schema**](/conceitos/schema-do-graphql) | O contrato: tipos e operações |
| [**Resolvers**](/conceitos/resolvers-do-graphql) | As funções que buscam cada campo |
| [**Context**](/conceitos/context-no-graphql) | O que a requisição carrega: usuário, banco, loaders |
| **Motor** | Quem faz parse, validate e execute. No Node, o pacote `graphql` |

> [!atencao] Válida não quer dizer barata
>
> A validação aceita qualquer consulta **correta**, até uma que traga o banco inteiro. Tamanho e custo se controlam com [limites](/conceitos/limites-no-graphql).
