> [!definicao]
>
> `$group` separa as fichas em **montes** e devolve **uma ficha por monte**, com contas feitas sobre ele: soma, média, contagem.

> [!analogia] Moedas do cofrinho
>
> Você separa em montes de 5, 10, 25 e 50 centavos. Depois conta **cada monte**. O critério de separar é o `_id`. O que você calcula de cada um são os **acumuladores**.

```animacao
moedas-do-cofrinho-mongodb
```

## Vendas por cidade

```js mongosh
db.pedidos.insertMany([
  { _id: 1, cidade: "Santos", cliente: "Ana", total: 120 },
  { _id: 2, cidade: "Recife", cliente: "Beto", total: 80 },
  { _id: 3, cidade: "Santos", cliente: "Caio", total: 45 },
  { _id: 4, cidade: "Santos", cliente: "Ana", total: 60 }
]).acknowledged
db.pedidos.aggregate([
  { $group: {
    _id: "$cidade",
    vendido: { $sum: "$total" },
    pedidos: { $sum: 1 },
    media: { $avg: "$total" },
    clientes: { $addToSet: "$cliente" }
  } },
  { $set: { clientes: { $sortArray: { input: "$clientes", sortBy: 1 } } } },
  { $sort: { vendido: -1 } }
])
```

O resultado:

```text resposta
[
  {
    _id: 'Santos',
    vendido: 225,
    pedidos: 3,
    media: 75,
    clientes: [ 'Ana', 'Caio' ]
  },
  {
    _id: 'Recife',
    vendido: 80,
    pedidos: 1,
    media: 80,
    clientes: [ 'Beto' ]
  }
]
```

`$sum: "$total"` soma o campo. `$sum: 1` soma um por ficha, ou seja, **conta**.

## Os acumuladores

| Acumulador | Dá |
| --- | --- |
| `$sum`, `$avg` | Soma e média |
| `$min`, `$max` | O menor e o maior valor |
| `$push` | Uma lista com todos |
| `$addToSet` | Uma lista sem repetidos |
| `$first`, `$last` | O primeiro e o último, na ordem em que chegaram |
| `$top`, `$topN` | O melhor, ou os melhores, por uma ordem |
| `$median`, `$percentile` | A mediana e os percentis |

## O maior pedido de cada cidade

```js mongosh
db.pedidos.aggregate([
  { $group: { _id: "$cidade", maior: { $top: { sortBy: { total: -1 }, output: ["$cliente", "$total"] } } } },
  { $sort: { _id: 1 } }
])
```

O resultado:

```text resposta
[
  { _id: 'Recife', maior: [ 'Beto', 80 ] },
  { _id: 'Santos', maior: [ 'Ana', 120 ] }
]
```

## Agrupar por dois campos, ou por nenhum

```js mongosh
db.pedidos.aggregate([{ $group: { _id: { cidade: "$cidade", cliente: "$cliente" }, n: { $sum: 1 } } }, { $sort: { n: -1, _id: 1 } }, { $limit: 2 }])
db.pedidos.aggregate([{ $group: { _id: null, total: { $sum: "$total" }, maior: { $max: "$total" } } }])
```

O resultado:

```text resposta
[
  { _id: { cidade: 'Santos', cliente: 'Ana' }, n: 2 },
  { _id: { cidade: 'Recife', cliente: 'Beto' }, n: 1 }
]
[ { _id: null, total: 305, maior: 120 } ]
```

Com `_id: null`, tudo vira um monte só.

> [!nao] `$push` em grupos gigantes
>
> `{ itens: { $push: "$$ROOT" } }` guarda as fichas inteiras. Com 500 mil em um grupo, o resultado passa dos [16 MB](/conceitos/limite-de-16-mb) e dá erro. Guarde só o que vai mostrar.

> [!atencao] Filtre os montes depois
>
> "Só cidades que venderam mais de 100" é um `$match` **depois** do `$group`. No SQL, seria o `HAVING`.
