> [!definicao]
>
> Uma **cola** com os estágios do `aggregate` e as receitas que mais se repetem.

> [!analogia] Caderno de receitas
>
> "Bolo de fubá: três ovos, dois copos de..." Você já sabe cozinhar. Só quer as **medidas**, sem a história da avó.

## Estágios

| Estágio | Faz |
| --- | --- |
| `$match` | Filtra. Ponha **primeiro** |
| `$project` | Escolhe e calcula campos |
| `$set` / `$unset` | Acrescenta ou tira campos, sem perder os outros |
| `$group` | Junta por uma chave e soma |
| `$sort`, `$limit`, `$skip` | Ordena e corta |
| `$unwind` | Uma ficha por item da lista |
| `$lookup` | Traz de outra coleção |
| `$facet` | Vários resultados de uma vez |
| `$bucket` | Agrupa por faixas |
| `$setWindowFields` | Soma acumulada, média móvel, posição |
| `$count`, `$sortByCount` | Conta |
| `$unionWith` | Junta duas coleções, uma embaixo da outra |
| `$out`, `$merge` | Grava o resultado. Sempre por último |

## Contas do $group

`$sum`, `$avg`, `$min`, `$max`, `$first`, `$last`, `$push` (lista), `$addToSet` (sem repetir), `$count`, `$topN`, `$median`, `$percentile`.

## Contas na ficha

| Tipo | Operadores |
| --- | --- |
| Números | `$add`, `$subtract`, `$multiply`, `$divide`, `$round` |
| Texto | `$concat`, `$toUpper`, `$trim`, `$split`, `$substrCP` |
| Datas | `$dateTrunc`, `$dateToString`, `$dateAdd`, `$dateDiff` |
| Condição | `$cond`, `$switch`, `$ifNull` |
| Listas | `$size`, `$filter`, `$map`, `$reduce`, `$first`, `$in` |
| Tipos | `$toString`, `$toInt`, `$toDecimal`, `$toDate`, `$convert` |

## Receitas

```js mongosh
db.v.insertMany([
  { cliente: "Ana", total: 50, em: ISODate("2026-11-03"), itens: [{ sku: "caneca", qtd: 2 }, { sku: "prato", qtd: 1 }] },
  { cliente: "Beto", total: 30, em: ISODate("2026-11-20"), itens: [{ sku: "caneca", qtd: 1 }] },
  { cliente: "Ana", total: 80, em: ISODate("2026-12-05"), itens: [{ sku: "copo", qtd: 4 }] },
]).acknowledged
```

**Total por mês:**

```js mongosh
db.v.aggregate([
  { $group: { _id: { $dateToString: { date: "$em", format: "%Y-%m" } }, total: { $sum: "$total" }, vendas: { $sum: 1 } } },
  { $sort: { _id: 1 } },
])
```

O resultado:

```text resposta
[
  { _id: '2026-11', total: 80, vendas: 2 },
  { _id: '2026-12', total: 80, vendas: 1 }
]
```

**Mais vendidos:**

```js mongosh
db.v.aggregate([
  { $unwind: "$itens" },
  { $group: { _id: "$itens.sku", qtd: { $sum: "$itens.qtd" } } },
  { $sort: { qtd: -1, _id: 1 } }, { $limit: 2 },
])
```

O resultado:

```text resposta
[ { _id: 'copo', qtd: 4 }, { _id: 'caneca', qtd: 3 } ]
```

**A última de cada um:**

```js mongosh
db.v.aggregate([
  { $sort: { em: -1 } },
  { $group: { _id: "$cliente", ultima: { $first: "$em" }, total: { $first: "$total" } } },
  { $sort: { _id: 1 } },
])
```

O resultado:

```text resposta
[
  { _id: 'Ana', ultima: ISODate('2026-12-05T00:00:00.000Z'), total: 80 },
  { _id: 'Beto', ultima: ISODate('2026-11-20T00:00:00.000Z'), total: 30 }
]
```

**Soma acumulada:**

```js mongosh
db.v.aggregate([
  { $setWindowFields: { sortBy: { em: 1 }, output: { ate: { $sum: "$total", window: { documents: ["unbounded", "current"] } } } } },
  { $project: { _id: 0, em: 1, ate: 1 } },
])
```

O resultado:

```text resposta
[
  { em: ISODate('2026-11-03T00:00:00.000Z'), ate: 50 },
  { em: ISODate('2026-11-20T00:00:00.000Z'), ate: 80 },
  { em: ISODate('2026-12-05T00:00:00.000Z'), ate: 160 }
]
```

**Página e total em uma ida:**

```js mongosh
db.v.aggregate([
  { $facet: { itens: [{ $sort: { em: -1 } }, { $limit: 1 }, { $project: { _id: 0, cliente: 1 } }], total: [{ $count: "n" }] } },
])
```

O resultado:

```text resposta
[ { itens: [ { cliente: 'Ana' } ], total: [ { n: 3 } ] } ]
```

**Quem não tem par:** clientes sem nenhuma venda.

```js exemplo
db.clientes.aggregate([
  { $lookup: { from: "v", localField: "nome", foreignField: "cliente", as: "v" } },
  { $match: { v: { $size: 0 } } },
])
```

> [!nao] `$sort` depois do `$group` não usa índice
>
> Ele ordena o que foi calculado, na memória, até 100 MB por estágio. Corte com `$match` e `$limit` o quanto antes.

> [!atencao] Monte de cima para baixo
>
> Rode com um estágio, veja a saída, acrescente o próximo. No Compass, cada estágio mostra uma amostra ao lado.
