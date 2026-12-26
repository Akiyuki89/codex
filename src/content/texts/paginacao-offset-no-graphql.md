> [!definicao]
>
> Na paginação por **offset**, você diz quantos itens **pular** e quantos **pegar**.

> [!analogia] "Leia a partir da linha 40"
>
> Funciona, até alguém **escrever uma linha nova no começo**. Agora a linha 40 é outra, e você relê a que já tinha lido.

## Como fica

```graphql
type Query {
  livros(limite: Int! = 20, pular: Int! = 0): PaginaDeLivros!
}

type PaginaDeLivros {
  itens: [Livro!]!
  total: Int!
}
```

```sql
SELECT id, titulo FROM livros
ORDER BY criado_em DESC, id DESC
LIMIT 20 OFFSET 40;
```

## O problema

```animacao
a-pagina-que-escorrega
```

| Problema | Por quê |
| --- | --- |
| **Repete ou pula itens** | Entrou ou saiu alguém antes da sua posição |
| **Lento no fundo** | `OFFSET 100000` lê cem mil linhas e joga fora |
| **Total caro** | `COUNT(*)` em tabela grande demora |

## Quando ainda serve

> [!sim] Boa escolha
>
> Painel administrativo, com poucos milhares de linhas, em que a pessoa quer pular para a **página 7**.

> [!nao] Má escolha
>
> Rolagem infinita, feeds e listas que mudam o tempo todo. Para isso, use [cursor](/conceitos/paginacao-por-cursor).

> [!atencao] Sempre com teto
>
> Sem limite máximo, alguém pede `limite: 1000000`. Recuse acima de um valor, como 100.
