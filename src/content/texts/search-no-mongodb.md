> [!definicao]
>
> O **`$search`** é uma etapa da [agregação](/conceitos/pipeline-de-agregacao) que procura no índice de busca. Cada ficha ganha uma **nota** de quanto combina, e as melhores vêm primeiro.

> [!analogia] Olheiro de futebol
>
> O clube pede: "**tem que** ser goleiro, **de preferência** canhoto, **não pode** ter mais de 25 anos". O olheiro dá uma nota a cada um e traz a lista do melhor para o pior.

```animacao
olheiro-de-futebol-mongodb
```

```js mongosh
db.receitas.insertMany([
  { nome: "Bolo de cenoura", texto: "Cobertura de chocolate", minutos: 50, vegana: false },
  { nome: "Mousse de chocolate", texto: "Só três ingredientes", minutos: 15, vegana: false },
  { nome: "Salada morna", texto: "Cenoura assada e grão-de-bico", minutos: 30, vegana: true },
  { nome: "Brigadeiro vegano", texto: "Leite de coco e chocolate amargo", minutos: 25, vegana: true }
]).acknowledged
db.receitas.createSearchIndex("default", { mappings: { dynamic: true } })
```

## A busca e a nota

```js mongosh
db.receitas.aggregate([
  { $search: { text: { query: "chocolate", path: ["nome", "texto"] } } },
  { $limit: 10 },
  { $project: { _id: 0, nome: 1, nota: { $round: [{ $meta: "searchScore" }, 2] } } }
])
```

O resultado:

```text resposta
[
  { nome: 'Mousse de chocolate', nota: 0.51 },
  { nome: 'Bolo de cenoura', nota: 0.36 },
  { nome: 'Brigadeiro vegano', nota: 0.28 }
]
```

A nota sobe quando a palavra é rara no conjunto, aparece mais vezes ou está em um texto curto. Ela só serve para **comparar** dentro da mesma busca: não é uma porcentagem.

## O título vale mais

```js mongosh
const peso = (n) => ({ score: { boost: { value: n } } });
db.receitas.aggregate([
  { $search: { compound: { should: [
    { text: { query: "cenoura", path: "nome", ...peso(5) } },
    { text: { query: "cenoura", path: "texto" } }
  ] } } },
  { $project: { _id: 0, nome: 1, nota: { $round: [{ $meta: "searchScore" }, 2] } } }
])
```

O resultado:

```text resposta
[
  { nome: 'Bolo de cenoura', nota: 2.53 },
  { nome: 'Salada morna', nota: 0.48 }
]
```

## Combinar: o `compound`

| Parte | Quer dizer | Mexe na nota |
| --- | --- | --- |
| `must` | Tem que combinar | Sim |
| `should` | Melhor se combinar | Sim |
| `filter` | Tem que combinar | Não |
| `mustNot` | Não pode combinar | Não |

"Algo com chocolate, vegano, de preferência com coco":

```js mongosh
db.receitas.aggregate([
  { $search: { compound: {
    must: [{ text: { query: "chocolate", path: ["nome", "texto"] } }],
    should: [{ text: { query: "coco", path: "texto" } }],
    filter: [{ equals: { path: "vegana", value: true } }, { range: { path: "minutos", lte: 30 } }]
  } } },
  { $project: { _id: 0, nome: 1 } }
])
```

O resultado:

```text resposta
[ { nome: 'Brigadeiro vegano' } ]
```

## Outros operadores

- **`phrase`**: as palavras juntas e em ordem. `slop: 1` deixa uma no meio.
- **`text` com `matchCriteria: "all"`**: exige **todas** as palavras, e não qualquer uma.
- **`fuzzy: { maxEdits: 1 }`**: perdoa uma letra trocada.
- **`exists`**: o campo está na ficha.

```ramos
Onde pôr a condição?
Vem do que a pessoa digitou -> must ou should
É uma caixinha marcada na tela -> filter
É "sem glúten", "sem lactose" -> mustNot, ou um campo próprio no filter
```

> [!nao] `$match` depois do `$search`
>
> Funciona, mas o banco busca as 10 mil fichas para depois jogar quase todas fora. Ponha a condição no **`filter`**, dentro do `$search`, e o índice resolve tudo.

> [!atencao] Traga menos
>
> Sempre ponha um `$limit` logo depois do `$search`. Para a próxima página, em vez de `$skip`, use `searchAfter` com o marcador que vem em `{ $meta: "searchSequenceToken" }`.
