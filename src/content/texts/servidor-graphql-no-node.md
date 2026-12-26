> [!definicao]
>
> Um servidor GraphQL precisa de duas coisas: o **schema** (o que existe) e os **resolvers** (como buscar). O **Apollo Server** cuida do resto.

> [!analogia] Abrir o restaurante
>
> Você entrega o **cardápio** e apresenta os **cozinheiros**. O salão, o garçom e o caixa já vêm prontos.

## Em um arquivo

```bash
npm install @apollo/server graphql
```

```ts servidor.ts
import { ApolloServer } from "@apollo/server";
import { startStandaloneServer } from "@apollo/server/standalone";

const typeDefs = `#graphql
  type Livro {
    id: ID!
    titulo: String!
  }

  type Query {
    livros: [Livro!]!
    livro(id: ID!): Livro
  }
`;

const livros = [
  { id: "1", titulo: "Dom Casmurro" },
  { id: "2", titulo: "Torto Arado" },
];

const resolvers = {
  Query: {
    livros: () => livros,
    livro: (_pai: unknown, args: { id: string }) =>
      livros.find((livro) => livro.id === args.id) ?? null,
  },
};

const servidor = new ApolloServer({ typeDefs, resolvers });
const { url } = await startStandaloneServer(servidor, { listen: { port: 4000 } });
console.log(`No ar em ${url}`);
```

Abra o endereço no navegador: fora de produção, aparece uma tela para escrever consultas. Ou teste pelo terminal:

```bash
curl http://localhost:4000 \
  -H "content-type: application/json" \
  -d '{"query":"{ livros { titulo } }"}'
```

```json
{ "data": { "livros": [{ "titulo": "Dom Casmurro" }, { "titulo": "Torto Arado" }] } }
```

O `#graphql` no começo do texto é só um comentário. Ele avisa ao editor para colorir.

## Com Express

Para ter outras rotas, CORS e desligamento controlado:

```bash
npm install express @as-integrations/express5
```

```ts servidor.ts
import { ApolloServer } from "@apollo/server";
import { ApolloServerPluginDrainHttpServer } from "@apollo/server/plugin/drainHttpServer";
import { expressMiddleware } from "@as-integrations/express5";
import express from "express";
import http from "node:http";

const app = express();
const httpServer = http.createServer(app);

const servidor = new ApolloServer({
  typeDefs,
  resolvers,
  plugins: [ApolloServerPluginDrainHttpServer({ httpServer })],
});
await servidor.start();

app.use("/graphql", express.json({ limit: "100kb" }), expressMiddleware(servidor));
httpServer.listen(4000);
```

O *drain* espera as consultas em andamento terminarem antes de desligar.

## Apollo Server ou Yoga?

| | Apollo Server | GraphQL Yoga |
| --- | --- | --- |
| Erros internos | Mostra a mensagem, até você [filtrar](/conceitos/estrategia-de-erros-no-graphql) | Já esconde |
| Subscriptions | Você monta com `graphql-ws` | Por SSE, já inclusas |
| Destaque | O mais usado, com muita documentação | Leve, roda em qualquer lugar com `fetch` |

> [!atencao] Versões que combinam
>
> O Apollo Server 6 exige `graphql` 17 e Node 22.18 ou mais novo. O [NestJS](/conceitos/graphql-com-nestjs) 14 do pacote GraphQL ainda usa o **Apollo Server 5**, com `graphql` 16.
