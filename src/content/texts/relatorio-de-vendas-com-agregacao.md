> [!definicao]
>
> Vamos montar o relatório **"quanto cada categoria vendeu por mês, e quanto isso é do total"**, uma etapa por vez.

> [!analogia] Receita de bolo provada no caminho
>
> O bom cozinheiro prova a massa, depois o creme, depois a calda. Se o bolo sair salgado, ele sabe **em que etapa** foi. Quem mistura tudo de uma vez só descobre no fim.

```animacao
provar-em-cada-etapa-mongodb
```

## Os dados

```js mongosh
db.produtos.insertMany([
  { _id: 1, nome: "Caneca", categoria: "casa" },
  { _id: 2, nome: "Boné", categoria: "roupa" },
  { _id: 3, nome: "Copo", categoria: "casa" }
]).acknowledged
db.pedidos.insertMany([
  { em: new Date("2026-07-10T15:00:00Z"), estado: "pago", itens: [{ p: 1, q: 2, v: 30 }] },
  { em: new Date("2026-08-02T15:00:00Z"), estado: "pago", itens: [{ p: 1, q: 1, v: 30 }, { p: 2, q: 1, v: 50 }] },
  { em: new Date("2026-08-15T15:00:00Z"), estado: "pago", itens: [{ p: 3, q: 2, v: 10 }] },
  { em: new Date("2026-08-20T15:00:00Z"), estado: "cancelado", itens: [{ p: 2, q: 9, v: 50 }] }
]).acknowledged
db.pedidos.createIndex({ estado: 1, em: 1 })
```

## Passo 1: quais pedidos

Só os pagos, no período. E uma ficha por item:

```js mongosh
const passo1 = [
  { $match: { estado: "pago", em: { $gte: new Date("2026-07-01"), $lt: new Date("2026-09-01") } } },
  { $unwind: "$itens" }
]
db.pedidos.aggregate([...passo1, { $project: { _id: 0, em: 1, itens: 1 } }, { $limit: 2 }])
```

O resultado:

```text resposta
[
  {
    em: ISODate('2026-07-10T15:00:00.000Z'),
    itens: { p: 1, q: 2, v: 30 }
  },
  {
    em: ISODate('2026-08-02T15:00:00.000Z'),
    itens: { p: 1, q: 1, v: 30 }
  }
]
```

O cancelado ficou de fora já no começo, com ajuda do índice.

## Passo 2: a categoria

O item só tem o código do produto. Somamos **por produto e mês** antes de juntar, para fazer menos buscas:

```js mongosh
const passo2 = [
  { $group: {
    _id: { mes: { $dateToString: { date: "$em", format: "%Y-%m", timezone: "America/Sao_Paulo" } }, p: "$itens.p" },
    valor: { $sum: { $multiply: ["$itens.q", "$itens.v"] } }
  } },
  { $lookup: { from: "produtos", localField: "_id.p", foreignField: "_id", as: "produto" } },
  { $group: { _id: { mes: "$_id.mes", categoria: { $first: "$produto.categoria" } }, valor: { $sum: "$valor" } } },
  { $sort: { _id: 1 } }
]
db.pedidos.aggregate([...passo1, ...passo2])
```

O resultado:

```text resposta
[
  { _id: { mes: '2026-07', categoria: 'casa' }, valor: 60 },
  { _id: { mes: '2026-08', categoria: 'casa' }, valor: 50 },
  { _id: { mes: '2026-08', categoria: 'roupa' }, valor: 50 }
]
```

## Passo 3: a parte do total

Cada linha precisa saber o total **do mês dela**. É trabalho para uma [janela](/conceitos/funcoes-de-janela-no-mongodb):

```js mongosh
const passo3 = [
  { $setWindowFields: { partitionBy: "$_id.mes", output: { totalMes: { $sum: "$valor" } } } },
  { $project: {
    _id: 0, mes: "$_id.mes", categoria: "$_id.categoria", valor: 1,
    parte: { $round: [{ $multiply: [{ $divide: ["$valor", "$totalMes"] }, 100] }, 0] }
  } },
  { $sort: { mes: 1, valor: -1 } }
]
db.pedidos.aggregate([...passo1, ...passo2, ...passo3])
```

O resultado:

```text resposta
[
  { valor: 60, mes: '2026-07', categoria: 'casa', parte: 100 },
  { valor: 50, mes: '2026-08', categoria: 'casa', parte: 50 },
  { valor: 50, mes: '2026-08', categoria: 'roupa', parte: 50 }
]
```

Em agosto, casa e roupa dividiram meio a meio.

## Conferir

Some por um caminho **diferente**, sem abrir listas nem juntar coleções:

```js mongosh
db.pedidos.find({ estado: "pago" }).toArray().flatMap(p => p.itens).reduce((s, i) => s + i.q * i.v, 0)
db.pedidos.aggregate([...passo1, ...passo2]).toArray().reduce((s, l) => s + l.valor, 0)
```

O resultado:

```text resposta
160
160
```

Os dois números iguais: o relatório não perdeu nem repetiu nada.

## Em produção

```ramos
Quem abre o relatório?
O dono, uma vez por dia -> Rode na hora
Cem vendedores, o dia todo -> View materializada, refeita a cada hora
Um painel ao vivo -> Valores calculados na gravação
```

> [!nao] Produto apagado
>
> Se o produto 3 não existir mais, `$first` não acha a categoria, e a linha sai sem nome. Guarde a **categoria no item** na hora da venda: é uma [cópia que não deve mudar](/conceitos/repetir-dados-de-proposito).

> [!atencao] Guarde os passos separados
>
> Um array por passo, como aqui, deixa o pipeline legível e fácil de testar. Uma lista de 80 linhas ninguém tem coragem de mexer.
