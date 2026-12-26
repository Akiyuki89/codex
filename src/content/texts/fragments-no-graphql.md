> [!definicao]
>
> Um **fragment** é um grupo de campos **com nome**, que pode ser usado em várias consultas.

> [!analogia] O combo do cardápio
>
> Em vez de repetir "hambúrguer, batata e suco" em toda comanda, você escreve **combo 1**. Se o combo mudar, muda em todo lugar.

## Como usar

```animacao
um-fragment-varias-telas
```

```graphql
fragment CartaoDeLivro on Livro {
  id
  titulo
  autor { nome }
}

query PaginaInicial {
  lancamentos { ...CartaoDeLivro }
  maisVendidos { ...CartaoDeLivro }
}
```

`on Livro` diz de qual tipo são os campos. `...` coloca o grupo ali.

## Junto do componente

O melhor uso não é economizar letras. É deixar **cada componente dizer o que precisa**:

```tsx CartaoDeLivro.tsx
import { gql } from "@apollo/client";

export const CARTAO_DE_LIVRO = gql`
  fragment CartaoDeLivro on Livro {
    id
    titulo
    capa
  }
`;

export function CartaoDeLivro({ livro }: { livro: { titulo: string; capa: string } }) {
  return <img src={livro.capa} alt={livro.titulo} />;
}
```

A página só inclui `...CartaoDeLivro`. Quando o cartão precisar do preço, você muda **um arquivo**.

## Inline fragment

Sem nome, serve para campos que só um dos tipos tem:

```graphql
query {
  feed {
    titulo
    ... on Video { duracao }
  }
}
```

> [!nao] O fragment gigante
>
> Um `TudoDoLivro` com 40 campos, usado em todo lugar, traz de volta o **excesso de dados** que o GraphQL evita. Um por componente, pequeno.
