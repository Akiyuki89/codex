> [!definicao]
>
> `$unionWith` acrescenta ao pipeline as fichas de **outra coleção**, como quem emenda uma lista na outra.

> [!analogia] Duas filas, um caixa
>
> Fechou um dos caixas. A fila dele se junta **ao fim** da outra, e todos são atendidos no mesmo lugar. Ninguém entrou no colo de ninguém: isso seria o `$lookup`.

```animacao
duas-filas-um-caixa-mongodb
```

## Pedidos atuais e arquivados

```js mongosh
db.pedidos.insertMany([{ _id: 3, ano: 2026, total: 30 }, { _id: 4, ano: 2026, total: 70 }]).acknowledged
db.pedidosArquivo.insertMany([{ _id: 1, ano: 2024, total: 65 }, { _id: 2, ano: 2025, total: 90 }]).acknowledged
db.pedidos.aggregate([
  { $unionWith: "pedidosArquivo" },
  { $group: { _id: "$ano", total: { $sum: "$total" } } },
  { $sort: { _id: 1 } }
])
```

O resultado:

```text resposta
[
  { _id: 2024, total: 65 },
  { _id: 2025, total: 90 },
  { _id: 2026, total: 100 }
]
```

Tudo o que vem depois do `$unionWith` enxerga as **duas** coleções.

## Uma linha do tempo com coisas diferentes

```js mongosh
db.comentarios.insertOne({ texto: "Gostei", criadoEm: new Date("2026-08-02"), pessoa: 7 }).acknowledged
db.compras.insertOne({ produto: "Caneca", pagoEm: new Date("2026-08-03"), pessoa: 7 }).acknowledged
db.comentarios.aggregate([
  { $match: { pessoa: 7 } },
  { $project: { _id: 0, tipo: "comentário", o: "$texto", em: "$criadoEm" } },
  { $unionWith: { coll: "compras", pipeline: [
    { $match: { pessoa: 7 } },
    { $project: { _id: 0, tipo: "compra", o: "$produto", em: "$pagoEm" } }
  ] } },
  { $sort: { em: -1 } }
])
```

O resultado:

```text resposta
[
  {
    tipo: 'compra',
    o: 'Caneca',
    em: ISODate('2026-08-03T00:00:00.000Z')
  },
  {
    tipo: 'comentário',
    o: 'Gostei',
    em: ISODate('2026-08-02T00:00:00.000Z')
  }
]
```

Cada lado deixou os campos com o **mesmo nome** antes de juntar. Depois, foi só ordenar.

## `$unionWith` ou `$lookup`?

| | `$unionWith` | `$lookup` |
| --- | --- | --- |
| O resultado | Mais **fichas** | As mesmas fichas, com um **campo** a mais |
| Precisa de ligação | Não | Sim |
| No SQL | `UNION ALL` | `JOIN` |

## Repetidos

Não há um `UNION` que tire repetidos. Se a mesma pessoa pode estar nas duas coleções, agrupe depois: `{ $group: { _id: "$email" } }`.

> [!nao] O `$match` do lado errado
>
> Um filtro **antes** do `$unionWith` só vale para a primeira coleção. O filtro da segunda vai no `pipeline` dela. Esquecer disso traz os dados de todo mundo.

> [!atencao] Muitas coleções iguais?
>
> `pedidos_2024`, `pedidos_2025`, `pedidos_2026`… se você sempre as empilha, elas deveriam ser **uma só**, com um campo `ano`. Veja [coleções demais](/conceitos/erros-de-modelagem-no-mongodb).
