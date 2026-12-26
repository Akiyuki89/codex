> [!definicao]
>
> O **GraphQL Code Generator** lê o **schema** e as **suas consultas** e escreve os tipos do TypeScript.

> [!analogia] O tradutor com o contrato na mão
>
> Ele não traduz "de ouvido". Olha o contrato e avisa: "essa cláusula **não existe mais**". Você descobre no escritório, e não na frente do cliente.

## Configurando

```bash
npm install -D @graphql-codegen/cli @graphql-codegen/client-preset
```

```ts codegen.ts
import type { CodegenConfig } from "@graphql-codegen/cli";

const config: CodegenConfig = {
  schema: "../api/schema.gql",
  documents: ["src/**/*.{ts,tsx}", "!src/gql/**/*"],
  generates: {
    "src/gql/": {
      preset: "client",
      config: { scalars: { DateTime: "string" } },
    },
  },
};

export default config;
```

```bash
npx graphql-codegen --watch
```

## Usando

```tsx DetalheDoLivro.tsx
import { useQuery } from "@apollo/client/react";
import { graphql } from "./gql";

const LIVRO = graphql(`
  query Livro($id: ID!) {
    livro(id: $id) {
      titulo
      criadoEm
    }
  }
`);

export function DetalheDoLivro({ id }: { id: string }) {
  const { data } = useQuery(LIVRO, { variables: { id } });
  return <h1>{data?.livro?.titulo}</h1>;
}
```

Ninguém escreveu um tipo. O gerado tem **só o que foi pedido**:

```ts
export type LivroQuery = { livro: { titulo: string, criadoEm: string } | null };
```

Usar `data.livro.paginas` dá erro de compilação: a consulta não pediu.

> [!atencao] Os scalars precisam de um tipo
>
> O gerador não sabe o que é `DateTime`. Sem a configuração acima, o campo perde a verificação de tipo. Em JSON, uma data chega como **texto**.

> [!sim] No CI
>
> Rode o gerador e o `tsc` com o schema novo. Se alguém remover um campo usado, o build do front **quebra antes** de ir ao ar.

O uso no React, com cache e mutations, está em [Apollo Client](/conceitos/apollo-client).
