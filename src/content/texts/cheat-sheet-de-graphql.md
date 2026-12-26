> [!definicao]
>
> Tudo o que a trilha explicou, para consultar **rápido**. Cada parte leva ao artigo completo.

## Consultas

```graphql
query NomeDaTela($id: ID!, $limite: Int = 10, $extra: Boolean!) {
  livro(id: $id) {
    __typename
    ...Cartao
    apelido: titulo
    avaliacoes(primeiros: $limite) { nota }
    sinopse @include(if: $extra)
  }
  feed {
    ... on Video { duracao }
  }
}

fragment Cartao on Livro {
  id
  titulo
}
```

| Quero | Escrevo | Artigo |
| --- | --- | --- |
| Ler | `query` | [Queries](/conceitos/queries-no-graphql) |
| Alterar | `mutation` | [Mutations](/conceitos/mutations-no-graphql) |
| Ser avisado | `subscription` | [Subscriptions](/conceitos/subscriptions-no-graphql) |
| Mandar um valor | `$variavel` | [Variáveis](/conceitos/argumentos-e-variaveis) |
| Reutilizar campos | `...Nome` | [Fragments](/conceitos/fragments-no-graphql) |
| Campo de um só tipo | `... on Tipo` | [Interface e union](/conceitos/modelagem-de-schema) |
| Renomear | `apelido: campo` | [Aliases](/conceitos/aliases-e-diretivas) |
| Ligar e desligar | `@include` e `@skip` | [Diretivas](/conceitos/aliases-e-diretivas) |

## Schema

```graphql
scalar DateTime
enum Status { ABERTO FECHADO }
interface Erro { mensagem: String! }
type SemEstoque implements Erro { mensagem: String! }
type Pedido { id: ID! status: Status! criadoEm: DateTime! }
union Resultado = Pedido | SemEstoque
input CriarPedidoInput { itens: [ID!]! }

type Query { pedido(id: ID!): Pedido }
type Mutation { criarPedido(dados: CriarPedidoInput!): Resultado! }
type Subscription { pedidoMudou(id: ID!): Pedido! }
```

| Escrita | Significa |
| --- | --- |
| `String` | Pode ser nulo |
| `String!` | Nunca é nulo |
| `[Livro!]!` | Lista sempre existe, sem itens nulos |
| `campo(x: Int = 10)` | Argumento com valor padrão |
| `"Texto"` antes do campo | Documentação |
| `@deprecated(reason: "…")` | Vai sair |

## Resolver

```ts
campo: (parent, args, context, info) => valor
```

## Códigos de erro

| Código | Quando | Status no Apollo |
| --- | --- | --- |
| `GRAPHQL_PARSE_FAILED` | Texto mal escrito | 400 |
| `GRAPHQL_VALIDATION_FAILED` | Não bate com o schema | 400 |
| `BAD_USER_INPUT` | Variável inválida | 400 |
| `PERSISTED_QUERY_NOT_FOUND` | Hash desconhecido: mande o texto | 200 |
| `INTERNAL_SERVER_ERROR` | Um resolver falhou | 200 |
| `UNAUTHENTICATED`, `FORBIDDEN` | Definidos por você | 200, ou o que você escolher |

## Testar pelo terminal

```bash
curl https://api.loja.com/graphql \
  -H "content-type: application/json" \
  -H "authorization: Bearer $TOKEN" \
  -d '{"query":"query L($id: ID!) { livro(id: $id) { titulo } }","variables":{"id":"1"}}'
```

## Instalar

| Projeto | Comando |
| --- | --- |
| Apollo Server 6 | `npm i @apollo/server graphql` |
| Com Express 5 | `npm i @as-integrations/express5 express` |
| Yoga | `npm i graphql-yoga graphql` |
| NestJS | `npm i @nestjs/graphql @nestjs/apollo @apollo/server@5 @as-integrations/express5@1 graphql@16` |
| N+1 | `npm i dataloader` |
| Tipos no front | `npm i -D @graphql-codegen/cli @graphql-codegen/client-preset` |

## Deu problema?

| Sintoma | Provável causa |
| --- | --- |
| Lento só com listas grandes | [N+1](/conceitos/problema-n-mais-1) |
| `data: null` por causa de um campo | [Non-null](/conceitos/null-e-non-null-no-graphql) que falhou |
| Status 200, mas deu erro | Normal: leia [errors](/conceitos/erros-no-graphql) |
| *Must have a selection of subfields* | Faltou `{ … }` em um objeto |
| *Potential Cross-Site Request Forgery* | Faltou `content-type: application/json` |
| *Another module or realm* | Duas cópias do pacote `graphql` instaladas |
| Aviso não chega para alguns | [PubSub em memória](/conceitos/subscriptions-em-escala) com vários servidores |
| Tela não atualiza depois da mutation | A resposta não devolveu o `id` |

## Antes de produção

- [Loaders](/conceitos/dataloader) novos a cada requisição, no context.
- [Listas](/conceitos/paginacao-por-cursor) com teto.
- [Tokens, profundidade e custo](/conceitos/limites-no-graphql) limitados, ou [lista fechada](/conceitos/persisted-queries) de consultas.
- [Permissão](/conceitos/autorizacao-no-graphql) no serviço, e não só na entrada.
- [Mensagens internas](/conceitos/estrategia-de-erros-no-graphql) escondidas do cliente.
- [Quebra de contrato](/conceitos/evolucao-do-schema) recusada no CI.
- [Métricas](/conceitos/observabilidade-do-graphql) por nome de operação.
