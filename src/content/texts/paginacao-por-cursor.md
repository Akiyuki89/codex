> [!definicao]
>
> O **cursor** é uma marca do **último item que você viu**. A próxima página é "os 20 **depois deste**".

> [!analogia] O marcador de livro
>
> Você não decora "parei na página 40". Coloca um **marcador**. Podem até acrescentar um prefácio: o marcador continua no lugar certo.

## Na prática

```animacao
o-marcador-de-pagina
```

```graphql
query {
  livros(first: 3, after: "WzQsOF0") {
    edges { node { titulo } }
    pageInfo { hasNextPage endCursor }
  }
}
```

| Argumento | Quer dizer |
| --- | --- |
| `first` + `after` | Os próximos N, depois deste cursor |
| `last` + `before` | Os N anteriores a este cursor |

## No servidor

O cursor guarda os valores usados na **ordenação**. A busca continua deles:

```sql
SELECT id, titulo, criado_em FROM livros
WHERE (criado_em, id) < ($1, $2)
ORDER BY criado_em DESC, id DESC
LIMIT 21;
```

Dois detalhes importantes:

- **O `id` desempata.** Dois livros criados no mesmo instante não podem ficar sem ordem.
- **Peça um a mais.** Quer 20? Busque 21. Se veio o 21º, existe próxima página, sem `COUNT`.

```ts paginar.ts
import { GraphQLError } from "graphql";

type Chave = [criadoEm: number, id: number];

export const codificar = (chave: Chave) =>
  Buffer.from(JSON.stringify(chave)).toString("base64url");

export function decodificar(cursor: string): Chave {
  try {
    const valor: unknown = JSON.parse(Buffer.from(cursor, "base64url").toString());
    if (Array.isArray(valor) && valor.length === 2 && valor.every(Number.isInteger)) {
      return valor as Chave;
    }
  } catch {
    // Cai no erro abaixo
  }
  throw new GraphQLError("Cursor inválido", { extensions: { code: "BAD_USER_INPUT" } });
}

export function montarPagina<T extends { id: number; criadoEm: number }>(linhas: T[], first: number) {
  const edges = linhas
    .slice(0, first)
    .map((node) => ({ node, cursor: codificar([node.criadoEm, node.id]) }));
  return {
    edges,
    pageInfo: { hasNextPage: linhas.length > first, endCursor: edges.at(-1)?.cursor ?? null },
  };
}
```

## O preço

| Ganha | Perde |
| --- | --- |
| Não repete nem pula por causa de itens novos | Pular direto para a página 7 |
| Rápido em qualquer ponto, com índice em `(criado_em, id)` | Trocar a ordem no meio do caminho |

> [!atencao] Opaco não é secreto
>
> O base64 só avisa "não mexa aqui dentro". Qualquer um **decodifica**. Não coloque nada sigiloso, e confira o conteúdo quando ele voltar.
