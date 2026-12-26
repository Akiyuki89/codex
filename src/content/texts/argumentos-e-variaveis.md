> [!definicao]
>
> **Argumentos** ajustam o que um campo devolve. **Variáveis** levam os valores desses argumentos **fora** do texto da consulta.

> [!analogia] O formulário e a caneta
>
> O formulário impresso é sempre igual. Só o que você escreve nos espaços muda. A consulta é o **formulário**, e as variáveis são o **preenchimento**.

## Com variáveis

```graphql
query LivrosDoGenero($genero: Genero!, $limite: Int = 10) {
  livros(filtro: { genero: $genero }, primeiros: $limite) {
    titulo
  }
}
```

```json
{ "genero": "ROMANCE", "limite": 5 }
```

`$genero: Genero!` é obrigatória. `$limite` tem valor padrão. No código:

```ts
const resposta = await fetch("/graphql", {
  method: "POST",
  headers: { "content-type": "application/json" },
  body: JSON.stringify({
    query: LIVROS_DO_GENERO,
    variables: { genero: "ROMANCE", limite: 5 },
  }),
});
```

> [!nao] Juntar textos
>
> `"{ livro(id: \"" + id + "\") { titulo } }"` deixa alguém **mudar a consulta** pelo valor. Também gera um texto diferente a cada vez, o que atrapalha cache e [consultas registradas](/conceitos/persisted-queries).

## Filtros que não viram monstro

```graphql
input FiltroDeLivros {
  busca: String
  genero: Genero
  publicadoEntre: PeriodoInput
}

input PeriodoInput {
  de: DateTime
  ate: DateTime
}

enum OrdemDeLivros {
  MAIS_NOVOS
  MAIS_VENDIDOS
}

type Query {
  livros(filtro: FiltroDeLivros, ordem: OrdemDeLivros = MAIS_NOVOS): [Livro!]!
}
```

> [!atencao] Não recrie o SQL
>
> Filtros com `and`, `or`, `gt` e `like` em qualquer campo parecem poderosos, mas permitem combinações **sem índice**, que derrubam o banco. Ofereça só o que as telas usam.
