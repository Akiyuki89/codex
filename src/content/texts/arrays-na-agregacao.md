> [!definicao]
>
> `$map`, `$filter` e `$reduce` trabalham **dentro da lista** de cada ficha: mudam os itens, escolhem alguns ou resumem tudo em um valor.

> [!analogia] Preparar a feira
>
> Você **lava** cada maçã: `$map`. **Separa** só as maduras: `$filter`. E faz **uma torta** com todas: `$reduce`. A sacola continua uma só, do começo ao fim.

```animacao
preparar-a-feira-mongodb
```

## Os três

```js mongosh
db.pedidos.insertMany([
  { _id: 1, itens: [{ p: "Caneca", q: 2, v: 30 }, { p: "Boné", q: 1, v: 50 }] },
  { _id: 2, itens: [{ p: "Copo", q: 6, v: 10 }] }
]).acknowledged
db.pedidos.aggregate([{ $project: {
  subtotais: { $map: { input: "$itens", as: "i", in: { $multiply: ["$$i.q", "$$i.v"] } } },
  caros: { $filter: { input: "$itens", as: "i", cond: { $gte: ["$$i.v", 40] } } },
  nomes: { $reduce: {
    input: "$itens.p", initialValue: "",
    in: { $concat: ["$$value", { $cond: [{ $eq: ["$$value", ""] }, "", " + "] }, "$$this"] }
  } }
} }])
```

O resultado:

```text resposta
[
  {
    _id: 1,
    subtotais: [ 60, 50 ],
    caros: [ { p: 'Boné', q: 1, v: 50 } ],
    nomes: 'Caneca + Boné'
  },
  { _id: 2, subtotais: [ 60 ], caros: [], nomes: 'Copo' }
]
```

- `as: "i"` dá um nome ao item, usado com **dois** cifrões: `$$i.q`.
- `"$itens.p"` já é a lista só com os nomes.
- No `$reduce`, `$$value` é o que já foi juntado, e `$$this` é o item da vez.

## A soma, do jeito curto

`$sum`, `$avg`, `$min` e `$max` aceitam uma lista direto:

```js mongosh
db.pedidos.aggregate([{ $project: {
  unidades: { $sum: "$itens.q" },
  total: { $sum: { $map: { input: "$itens", in: { $multiply: ["$$this.q", "$$this.v"] } } } }
} }])
```

O resultado:

```text resposta
[
  { _id: 1, unidades: 3, total: 110 },
  { _id: 2, unidades: 6, total: 60 }
]
```

## Outras ferramentas

| Quero | Uso |
| --- | --- |
| Quantos itens | `$size` |
| Primeiro, último, pela posição | `$first`, `$last`, `$arrayElemAt` |
| Um pedaço | `$slice` |
| Em ordem | `$sortArray` |
| Contém? | `$in: [valor, "$lista"]` |
| Emendar | `$concatArrays` |
| O que há nas duas, ou só em uma | `$setIntersection`, `$setDifference` |
| Uma sequência de números | `$range: [0, 5]` |

```js mongosh
db.pessoas.insertOne({ gosta: ["mar", "café", "livros"], vizinhos: ["café", "mar", "bola"] }).acknowledged
db.pessoas.aggregate([{ $project: { _id: 0, emComum: { $sortArray: { input: { $setIntersection: ["$gosta", "$vizinhos"] }, sortBy: 1 } } } }])
```

O resultado:

```text resposta
[ { emComum: [ 'café', 'mar' ] } ]
```

> [!nao] `$size` em campo que não é lista
>
> Se uma ficha não tem o campo, a consulta inteira falha com "The argument to $size must be an array". Proteja: `{ $size: { $ifNull: ["$itens", []] } }`.

> [!atencao] Também em updates
>
> As mesmas expressões valem no [update com pipeline](/conceitos/atualizar-com-pipeline): dá para recalcular o total do pedido no banco, a partir dos itens.
