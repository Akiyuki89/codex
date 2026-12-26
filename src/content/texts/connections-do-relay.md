> [!definicao]
>
> A especificação do **Relay** (o cliente GraphQL do Facebook) define um **formato padrão** para listas paginadas por cursor. Muita gente usa o formato sem usar o Relay.

> [!analogia] O álbum de fotos
>
> O álbum é a *connection*. Cada **cantinho** que prende uma foto é a *edge*, e nele dá para anotar "colada em janeiro". A **foto** é o *node*. A etiqueta "continua no volume 2" é o *pageInfo*.

## O formato

```graphql
type LivroConnection {
  edges: [LivroEdge!]!
  pageInfo: PageInfo!
}

type LivroEdge {
  cursor: String!
  node: Livro!
}

type PageInfo {
  hasNextPage: Boolean!
  hasPreviousPage: Boolean!
  startCursor: String
  endCursor: String
}

type Query {
  livros(first: Int, after: String, last: Int, before: String): LivroConnection!
}
```

## Para que serve a edge

Ela parece sobrar, até a **relação** ter dados próprios:

```graphql
type MembroEdge {
  cursor: String!
  node: Usuario!
  entrouEm: DateTime!
  papel: Papel!
}
```

`papel` não é do usuário. É do usuário **naquele grupo**.

## Vale a pena?

| Situação | Sugestão |
| --- | --- |
| Usa Relay | Obrigatório |
| Muitas listas e um front grande | Sim: tudo fica igual |
| Apollo Client | Ajuda: `relayStylePagination()` junta as páginas no cache |
| Projeto pequeno | `itens` e `proximoCursor` bastam |

> [!sim] Escolha um só
>
> O pior cenário é cada lista paginar de um jeito. Decida **no começo** e repita.
