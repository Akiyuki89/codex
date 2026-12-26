> [!definicao]
>
> Um **scalar personalizado** é um tipo simples com regra própria. Em vez de `String` para tudo, você declara `DateTime`, `URL` ou `Email`.

> [!analogia] O molde da peça
>
> A porta de entrada tem um molde. A peça que não encaixa **nem entra** na fábrica, e quem está lá dentro não precisa conferir de novo.

## Criando um DateTime

```graphql schema.graphql
scalar DateTime

type Pedido {
  id: ID!
  criadoEm: DateTime!
}
```

```ts scalars.ts
import { GraphQLError, GraphQLScalarType } from "graphql";

export const DateTime = new GraphQLScalarType<Date, string>({
  name: "DateTime",
  description: "Data e hora em ISO 8601, como 2026-01-31T10:00:00.000Z.",
  // Saída: do servidor para o cliente.
  coerceOutputValue: (valor) => (valor as Date).toISOString(),
  // Entrada: do cliente para o servidor.
  coerceInputValue: (valor) => {
    const data = typeof valor === "string" ? new Date(valor) : null;
    if (!data || Number.isNaN(data.getTime())) throw new GraphQLError("Data inválida");
    return data;
  },
});
```

Depois, junte ao resto: `resolvers = { DateTime, Query: { … } }`. Uma data errada é recusada **antes** de qualquer resolver rodar.

> [!atencao] Os nomes mudaram na versão 17
>
> No `graphql` 16, os mesmos métodos se chamam `serialize` e `parseValue`. É o que você vai encontrar em projetos mais antigos.

## Quais valem a pena

| Scalar | Por quê |
| --- | --- |
| `DateTime` | Um formato só para datas |
| `URL`, `Email` | Recusam lixo cedo |
| `Decimal` | Dinheiro como texto, sem erro de arredondamento |

Você não precisa escrever todos: o pacote `graphql-scalars` traz dezenas prontos.

> [!sim] Dinheiro
>
> Mande **centavos** em `Int`, se os valores couberem em 32 bits, ou um `Decimal` em texto. Com `Float`, `0.1 + 0.2` dá `0.30000000000000004`.

> [!nao] JSON para tudo
>
> Um campo `dados: JSON` aceita qualquer coisa, e o cliente **perde** o autocompletar, a validação e a escolha de campos. Reserve para o que é livre de verdade, como configurações de um plugin.
