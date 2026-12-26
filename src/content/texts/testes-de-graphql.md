> [!definicao]
>
> Teste cada coisa no **menor lugar** possível: a regra no caso de uso, e o encaixe (schema, resolvers e context) com operações completas.

> [!analogia] O ensaio da peça
>
> Cada ator decora o **seu** texto em casa (unitário). Depois há o ensaio geral, com **todos** no palco (integração). Ninguém descobre que não sabe o texto na estreia.

## O que testar em cada nível

| Nível | O que testar | Quantidade |
| --- | --- | --- |
| **Caso de uso** | Regras, com repositório falso | Muitos |
| **Operação** | Schema + resolvers + context | Alguns, os caminhos importantes |
| **Contrato** | O schema [não quebrou](/conceitos/evolucao-do-schema) | Um |

Resolver fino quase não precisa de teste unitário: ele só repassa.

## Uma operação completa

```ts pedidos.test.ts
import { ApolloServer } from "@apollo/server";
import assert from "node:assert/strict";
import { test } from "node:test";

const servidor = new ApolloServer<Contexto>({ typeDefs, resolvers });

async function executar(query: string, contextValue: Contexto, variables = {}) {
  const { body } = await servidor.executeOperation({ query, variables }, { contextValue });
  assert(body.kind === "single");
  return body.singleResult;
}

test("quem não é dono não vê o pedido", async () => {
  const resultado = await executar(
    "query ($id: ID!) { pedido(id: $id) { total } }",
    criarContexto({ usuario: { id: "bia" } }),
    { id: "pedido-da-ana" },
  );

  assert.equal(resultado.errors, undefined);
  assert.deepEqual({ ...resultado.data }, { pedido: null });
});
```

`executeOperation` passa por parse, validação e resolvers, sem HTTP. Para testar cabeçalhos, cookies e a montagem do context, aí sim suba o servidor em uma porta livre.

## Travando o N+1

```ts
test("lista de livros faz só duas consultas", async () => {
  const contexto = criarContexto();
  await executar("{ livros { titulo autor { nome } } }", contexto);
  assert.equal(contexto.banco.consultas, 2);
});
```

> [!atencao] Sempre confira errors
>
> `resultado.data` pode vir preenchido **com erro junto**. Um teste que olha só o `data` passa sem perceber.

> [!atencao] Vitest com duas cópias
>
> Se aparecer *Cannot use GraphQLSchema from another module or realm*, o Vitest carregou o pacote `graphql` duas vezes. O guia de migração do Apollo Server 6 mostra as `resolve.conditions` que resolvem.
