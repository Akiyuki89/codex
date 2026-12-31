> [!definicao]
>
> O `$lookup` aceita um **pipeline**: etapas que rodam na outra coleção **antes** de o resultado ser colado na ficha.

> [!analogia] Recado detalhado
>
> Em vez de "traga a pasta da Ana", você diz: "traga as **duas últimas** consultas da Ana, **só a data e o motivo**". A recepcionista volta com duas folhas, e não com a gaveta inteira.

```animacao
recado-detalhado-mongodb
```

## Os dois últimos pedidos de cada um

```js mongosh
db.clientes.insertMany([{ _id: 7, nome: "Ana", limite: 100 }, { _id: 8, nome: "Beto", limite: 50 }]).acknowledged
db.pedidos.insertMany([
  { _id: 1, clienteId: 7, total: 120, em: new Date("2026-01-05") },
  { _id: 2, clienteId: 7, total: 30, em: new Date("2026-02-05") },
  { _id: 3, clienteId: 7, total: 90, em: new Date("2026-03-05") },
  { _id: 4, clienteId: 8, total: 80, em: new Date("2026-03-09") }
]).acknowledged
db.pedidos.createIndex({ clienteId: 1, em: -1 })
db.clientes.aggregate([
  { $lookup: {
    from: "pedidos", localField: "_id", foreignField: "clienteId", as: "ultimos",
    pipeline: [{ $sort: { em: -1 } }, { $limit: 2 }, { $project: { total: 1 } }]
  } },
  { $project: { nome: 1, ultimos: 1 } }
])
```

O resultado:

```text resposta
[
  {
    _id: 7,
    nome: 'Ana',
    ultimos: [ { _id: 3, total: 90 }, { _id: 2, total: 30 } ]
  },
  { _id: 8, nome: 'Beto', ultimos: [ { _id: 4, total: 80 } ] }
]
```

`localField` e `foreignField` ligam os dois lados. O `pipeline` trabalha **só** com os pedidos daquele cliente.

## Levar um valor daqui para lá

"Pedidos acima do limite **daquele** cliente" precisa de um campo do cliente dentro do pipeline. É o papel do `let`:

```js mongosh
db.clientes.aggregate([
  { $lookup: {
    from: "pedidos", localField: "_id", foreignField: "clienteId", as: "estouros",
    let: { limite: "$limite" },
    pipeline: [
      { $match: { $expr: { $gt: ["$total", "$$limite"] } } },
      { $project: { _id: 0, total: 1 } }
    ]
  } },
  { $project: { nome: 1, estouros: "$estouros.total" } }
])
```

O resultado:

```text resposta
[
  { _id: 7, nome: 'Ana', estouros: [ 120 ] },
  { _id: 8, nome: 'Beto', estouros: [ 80 ] }
]
```

- `$total`, com **um** cifrão, é do pedido.
- `$$limite`, com **dois**, é a variável que veio do cliente.
- Comparar com variável exige [`$expr`](/conceitos/expr-no-mongodb).

## Contar sem carregar

```js mongosh
db.clientes.aggregate([
  { $lookup: { from: "pedidos", localField: "_id", foreignField: "clienteId", as: "n", pipeline: [{ $count: "total" }] } },
  { $project: { nome: 1, pedidos: { $ifNull: [{ $first: "$n.total" }, 0] } } }
])
```

O resultado:

```text resposta
[
  { _id: 7, nome: 'Ana', pedidos: 3 },
  { _id: 8, nome: 'Beto', pedidos: 1 }
]
```

> [!nao] Esquecer a ligação
>
> Sem `localField` nem `$match`, cada cliente recebe **todos** os pedidos da loja. A consulta fica lenta e o resultado passa dos 16 MB.

> [!atencao] Dentro do pipeline, o índice ainda vale
>
> `{ clienteId: 1, em: -1 }` atende a ligação **e** a ordenação. É a [regra ESR](/conceitos/regra-esr), aplicada ao lado de lá.
