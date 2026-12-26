> [!definicao]
>
> Uma API GraphQL costuma **não ter versões**. Ela cresce: campos novos entram, e os velhos são **aposentados** aos poucos.

> [!analogia] A obra na avenida
>
> A prefeitura não fecha a rua de um dia para o outro. Abre a **nova**, coloca a placa "esta via será fechada", **conta os carros** e só fecha quando ninguém passa mais.

## A troca em quatro passos

```animacao
a-rua-nova-e-a-antiga
```

```graphql
type Usuario {
  nome: String @deprecated(reason: "Use nomeCompleto. Sai em 2027-03-01.")
  nomeCompleto: String!
}
```

O editor mostra o campo **riscado**, com o motivo.

## O que quebra

| Mudança | Quebra? |
| --- | --- |
| Campo ou tipo novo | Não |
| Argumento novo **opcional** | Não |
| Argumento novo **obrigatório** | **Sim** |
| Remover ou renomear campo | **Sim** |
| Saída: `String` vira `String!` | Não |
| Saída: `String!` vira `String` | **Sim** |
| Entrada: `String` vira `String!` | **Sim** |
| Valor novo em enum ou union | **Cuidado**: o aplicativo antigo não conhece |

## Checando no CI

```bash
npx @graphql-inspector/cli diff 'git:origin/main:schema.gql' schema.gql
```

O comando compara os dois contratos e **falha** se houver quebra. Dá para fazer sem ferramenta, só com o pacote `graphql` 17:

```ts contrato.test.ts
import { BreakingChangeType, buildSchema, findSchemaChanges } from "graphql";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";

test("o schema não quebra quem já usa", () => {
  const publicado = buildSchema(readFileSync("schema.publicado.gql", "utf8"));
  const atual = buildSchema(readFileSync("schema.gql", "utf8"));

  const quebras = findSchemaChanges(publicado, atual).filter((m) => m.type in BreakingChangeType);
  assert.deepEqual(quebras.map((m) => m.description), []);
});
```

## Quando remover

```ramos
Alguém ainda pede o campo?
Sim, no site -> Atualize o site e espere
Sim, em aplicativo antigo -> Mantenha, ou force a atualização
Ninguém há um mês -> Pode remover
```

Para responder, [registre o uso por campo](/conceitos/observabilidade-do-graphql). Com [consultas registradas](/conceitos/persisted-queries) é ainda mais fácil: a lista mostra exatamente quem usa o quê.

> [!nao] Data sem medição
>
> "Sai em março" não basta. Se em março houver 2% das pessoas usando, remover quebra **essas pessoas**. A data vale junto com o número.
