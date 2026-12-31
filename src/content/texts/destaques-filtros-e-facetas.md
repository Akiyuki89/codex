> [!definicao]
>
> Três coisas fazem uma página de busca boa. O **destaque** mostra por que o resultado apareceu. O **filtro** estreita. A **faceta** conta quantos há em cada grupo: "Livros (12), Jogos (3)".

> [!analogia] Loja de roupas com placas
>
> Você pede "camisa azul". A vendedora aponta **onde está escrito azul** na etiqueta. E, no corredor, as placas dizem: "P: 4, M: 9, G: **nenhuma**". Ninguém entra à toa no corredor G.

```animacao
placas-da-loja-mongodb
```

```js mongosh
db.livros.insertMany([
  { titulo: "Mar aberto", resumo: "Dois irmãos cruzam o mar em um barco de papel.", genero: "romance", preco: 30 },
  { titulo: "Fauna do litoral", resumo: "Os bichos do mar e da areia.", genero: "ciência", preco: 80 },
  { titulo: "Ondas", resumo: "Poemas sobre o mar e a saudade.", genero: "poesia", preco: 25 },
  { titulo: "Porto", resumo: "Um crime no cais, perto do mar.", genero: "romance", preco: 45 }
]).acknowledged
db.livros.createSearchIndex("default", { mappings: { fields: {
  titulo: { type: "string", analyzer: "lucene.portuguese" },
  resumo: { type: "string", analyzer: "lucene.portuguese" },
  genero: { type: "token" },
  preco: { type: "number" }
} } })
```

O tipo **`token`** guarda o texto inteiro, sem cortar. É o certo para filtros e facetas de categoria.

## Destaque

```js mongosh
db.livros.aggregate([
  { $search: { text: { query: "mar", path: ["titulo", "resumo"] }, highlight: { path: "resumo" } } },
  { $limit: 1 },
  { $project: { _id: 0, titulo: 1, trechos: { $meta: "searchHighlights" } } }
]).toArray()[0].trechos[0].texts
```

O resultado:

```text resposta
[
  { value: 'Dois irmãos cruzam o ', type: 'text' },
  { value: 'mar', type: 'hit' },
  { value: ' em um barco de papel.', type: 'text' }
]
```

Vêm pedaços: `hit` é a palavra achada, e `text`, o resto. Na tela, monte cada pedaço como **texto** e ponha o `hit` dentro de `<mark>`. Nunca junte tudo como HTML: o resumo pode ter sido escrito por alguém mal-intencionado.

## Facetas

```js mongosh
db.livros.aggregate([
  { $searchMeta: { facet: {
    operator: { text: { query: "mar", path: ["titulo", "resumo"] } },
    facets: {
      generos: { type: "string", path: "genero" },
      precos: { type: "number", path: "preco", boundaries: [0, 40, 100] }
    }
  } } }
])
```

O resultado:

```text resposta
[
  {
    count: { lowerBound: Long('4') },
    facet: {
      precos: {
        buckets: [ { _id: 0, count: Long('2') }, { _id: 40, count: Long('2') } ]
      },
      generos: {
        buckets: [
          { _id: 'romance', count: Long('2') },
          { _id: 'ciência', count: Long('1') },
          { _id: 'poesia', count: Long('1') }
        ]
      }
    }
  }
]
```

O `$searchMeta` devolve **só** as contagens. As contas saem do índice, sem abrir as fichas.

## As fichas e as contagens juntas

Dentro de um `$search` com `facet`, as contagens ficam em `$$SEARCH_META`:

```js mongosh
db.livros.aggregate([
  { $search: { facet: {
    operator: { compound: {
      must: [{ text: { query: "mar", path: ["titulo", "resumo"] } }],
      filter: [{ equals: { path: "genero", value: "romance" } }]
    } },
    facets: { generos: { type: "string", path: "genero" } }
  } } },
  { $facet: { livros: [{ $project: { _id: 0, titulo: 1 } }], meta: [{ $replaceWith: "$$SEARCH_META" }, { $limit: 1 }] } }
])
```

O resultado:

```text resposta
[
  {
    livros: [ { titulo: 'Mar aberto' }, { titulo: 'Porto' } ],
    meta: [
      {
        count: { lowerBound: Long('2') },
        facet: { generos: { buckets: [ { _id: 'romance', count: Long('2') } ] } }
      }
    ]
  }
]
```

Repare: com o filtro de romance, a faceta só conta romances. Para mostrar "poesia (1)" ao lado, faça a contagem **sem** o filtro daquele grupo, em uma segunda busca.

```ramos
O total exato importa?
"Cerca de 12 mil resultados" -> count com type lowerBound, que é mais rápido
"12.348 resultados" -> count com type total
```

> [!nao] Faceta vazia
>
> O campo foi mapeado como `string`, que o corta em palavras. Para contar, precisa ser `token`. Em um índice dinâmico, confira o que entrou.

> [!atencao] Zero é informação
>
> Esconda os grupos com zero, ou mostre-os apagados. Deixar a pessoa clicar e cair em uma página vazia é o jeito mais rápido de perdê-la.
