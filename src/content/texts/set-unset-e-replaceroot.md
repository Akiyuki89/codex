> [!definicao]
>
> `$set` **acrescenta** campos, `$unset` **tira** e `$replaceRoot` (ou `$replaceWith`) põe **outra ficha no lugar** da atual.

> [!analogia] Boneca russa
>
> Você pode pintar um laço na boneca (`$set`), apagar o laço (`$unset`) ou jogar fora a de fora e ficar com **a de dentro** (`$replaceWith`).

```animacao
boneca-russa-mongodb
```

## Acrescentar

```js mongosh
db.vendas.insertMany([
  { _id: 1, produto: { nome: "Caneca", cor: "azul" }, preco: 30, quantidade: 2, interno: "x9" },
  { _id: 2, produto: { nome: "Boné", cor: "preto" }, preco: 50, quantidade: 1, interno: "x7" }
]).acknowledged
db.vendas.aggregate([
  { $set: { subtotal: { $multiply: ["$preco", "$quantidade"] } } },
  { $set: { comDesconto: { $multiply: ["$subtotal", 0.9] } } },
  { $unset: ["interno", "produto.cor"] }
])
```

O resultado:

```text resposta
[
  {
    _id: 1,
    produto: { nome: 'Caneca' },
    preco: 30,
    quantidade: 2,
    subtotal: 60,
    comDesconto: 54
  },
  {
    _id: 2,
    produto: { nome: 'Boné' },
    preco: 50,
    quantidade: 1,
    subtotal: 50,
    comDesconto: 45
  }
]
```

Foram **dois** `$set`, porque o segundo usa o `subtotal` que o primeiro criou. Dentro de uma mesma etapa, os campos novos ainda não existem.

A coleção continua igual. A agregação só **mostra**, a não ser que você use [`$merge`](/conceitos/merge-e-out).

## Trocar a ficha

```js mongosh
db.vendas.aggregate([{ $replaceWith: "$produto" }])
```

O resultado:

```text resposta
[ { nome: 'Caneca', cor: 'azul' }, { nome: 'Boné', cor: 'preto' } ]
```

`$replaceRoot: { newRoot: "$produto" }` faz o mesmo. É a forma antiga.

Muito útil com [`$mergeObjects`](/conceitos/lookup-no-mongodb), para juntar duas fichas em uma:

```js mongosh
db.vendas.aggregate([
  { $replaceWith: { $mergeObjects: ["$produto", { venda: "$_id", preco: "$preco" }] } }
])
```

O resultado:

```text resposta
[
  { nome: 'Caneca', cor: 'azul', venda: 1, preco: 30 },
  { nome: 'Boné', cor: 'preto', venda: 2, preco: 50 }
]
```

## Os nomes

| Etapa | Também se chama | Faz |
| --- | --- | --- |
| `$set` | `$addFields` | Acrescenta ou troca |
| `$unset` | `$project` com `0` | Tira |
| `$replaceWith` | `$replaceRoot` | Troca a ficha toda |

> [!nao] A ficha de dentro não existe
>
> Se uma venda não tem `produto`, o `$replaceWith` **para tudo** com erro. Proteja: `{ $ifNull: ["$produto", {}] }`, ou filtre antes com `$match`.

> [!atencao] Não é o `$set` do update?
>
> Tem o mesmo nome e outro lugar. No update, `{ $set: { a: 1 } }` grava. Na agregação, é uma etapa que calcula. E, no [update com pipeline](/conceitos/atualizar-com-pipeline), os dois se encontram.
