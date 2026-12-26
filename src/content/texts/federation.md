> [!definicao]
>
> Na **federation**, cada serviço publica um **subgraph**: a sua parte do schema. Um **roteador** compõe as partes e atende o cliente como se fosse uma API só.

> [!analogia] O prontuário do hospital
>
> O laboratório guarda os exames, a farmácia guarda os remédios. Cada setor cuida do **seu**. O que une tudo é o **número do paciente**. Com ele, a recepção monta o prontuário completo.

## Quem tem o quê

```animacao
cada-servico-uma-parte
```

```graphql usuarios.graphql
extend schema
  @link(url: "https://specs.apollo.dev/federation/v2.3", import: ["@key"])

type Usuario @key(fields: "id") {
  id: ID!
  nome: String!
}

type Query {
  usuario(id: ID!): Usuario
}
```

```graphql pedidos.graphql
extend schema
  @link(url: "https://specs.apollo.dev/federation/v2.3", import: ["@key"])

type Usuario @key(fields: "id") {
  id: ID!
  pedidos: [Pedido!]!
}

type Pedido {
  id: ID!
  total: Int!
}
```

`Usuario` aparece nos dois. A `@key` é o **número do paciente**: diz que são a mesma pessoa. O serviço de pedidos **acrescenta** o campo `pedidos` sem mexer no outro.

## Achando a referência

```ts pedidos/servidor.ts
import { ApolloServer } from "@apollo/server";
import { buildSubgraphSchema } from "@apollo/subgraph";
import { parse } from "graphql";

const resolvers = {
  Usuario: {
    // O roteador manda { __typename: "Usuario", id: "7" }
    __resolveReference: ({ id }: { id: string }) => ({ id }),
    pedidos: (usuario: { id: string }, _args: unknown, ctx: Contexto) =>
      ctx.loaders.pedidosPorUsuario.load(usuario.id),
  },
};

const servidor = new ApolloServer({
  schema: buildSubgraphSchema([{ typeDefs: parse(typeDefs), resolvers }]),
});
```

## O caminho de uma consulta

```fluxo
Roteador recebe -> Pede o nome a usuários -> Manda o id a pedidos -> Junta e responde
```

Repare: a segunda busca **espera** a primeira. Consultas que saltam por quatro serviços somam quatro tempos.

## Os custos

| Custo | Como aliviar |
| --- | --- |
| Latência entre serviços | Agrupar por domínio, evitar saltos em fila |
| N+1 **entre serviços** | O roteador manda os ids em lote. Use loader no `__resolveReference` |
| Mudança que não compõe | Conferir a composição no CI, antes de publicar |
| Achar a lentidão | [Tracing](/conceitos/observabilidade-do-graphql) ponta a ponta |

> [!nao] Subgraph aberto na internet
>
> O campo interno `_entities` devolve qualquer objeto pelo id. Deixe os subgraphs em **rede privada**: só o roteador fala com eles, e cada um ainda confere a permissão.
