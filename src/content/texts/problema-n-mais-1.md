> [!definicao]
>
> **N+1** é fazer **1** consulta para trazer uma lista e mais **N**, uma para cada item.

> [!analogia] Um ovo por viagem
>
> A receita pede dez ovos. Você vai ao mercado, compra **um**, volta. Vai de novo, compra outro. Cada viagem é rápida. As dez, não.

## Como acontece

```animacao
uma-busca-por-item
```

```graphql
query {
  livros {
    titulo
    autor { nome }
  }
}
```

```ts
const resolvers = {
  Query: {
    livros: () => banco.query("SELECT * FROM livros"), // 1
  },
  Livro: {
    autor: (livro: { autorId: string }) =>
      banco.query("SELECT * FROM autores WHERE id = $1", [livro.autorId]), // + N
  },
};
```

Cada resolver, sozinho, está certo. O problema só aparece **no conjunto**. Ele não é exclusivo do GraphQL: veja como surge em qualquer banco em [Consultas N+1](/conceitos/consultas-n-mais-1).

## Medindo

No teste que fizemos para este artigo, com 10 livros de 2 autores:

| Versão | Consultas ao banco |
| --- | --- |
| Um resolver por autor | **11** |
| Com [DataLoader](/conceitos/dataloader) | **2** |

Com 1.000 livros, seriam 1.001 contra as mesmas 2.

## As saídas

| Saída | Como | Cuidado |
| --- | --- | --- |
| **Lote** | [DataLoader](/conceitos/dataloader) junta os ids | Precisa ser um por requisição |
| **Join** | A lista já traz o autor | Paga até quando ninguém pediu |
| **Projeção** | Ler em `info` o que foi pedido e montar o SQL | Mais código, ou uma biblioteca |

Comece pelo **lote**: resolve a maioria dos casos sem amarrar os resolvers.

> [!sim] Descubra cedo
>
> Conte as consultas por requisição no ambiente de desenvolvimento e **avise** quando passar de 20. Com dez linhas na sua máquina, ninguém sente a lentidão.
