> [!definicao]
>
> **`$pull`** tira da lista tudo o que combinar com uma condição. **`$pop`** tira um item da ponta. **`$pullAll`** tira uma relação de valores exatos.

> [!analogia] Arrumar a geladeira
>
> "Tire **tudo** que venceu" é o `$pull`. "Tire o que está na frente" é o `$pop`. "Tire o leite e o iogurte" é o `$pullAll`.

```animacao
arrumar-a-geladeira-mongodb
```

## Por condição

```js mongosh
db.carrinhos.insertOne({ _id: "Bia", itens: [
  { produto: "Caneca", qtd: 2 }, { produto: "Boné", qtd: 1 }, { produto: "Mochila", qtd: 0 }
] }).acknowledged
db.carrinhos.updateOne({ _id: "Bia" }, { $pull: { itens: { produto: "Boné" } } }).modifiedCount
db.carrinhos.updateOne({ _id: "Bia" }, { $pull: { itens: { qtd: { $lte: 0 } } } }).modifiedCount
db.carrinhos.findOne()
```

O resultado:

```text resposta
{ _id: 'Bia', itens: [ { produto: 'Caneca', qtd: 2 } ] }
```

Na lista de fichas, a condição vale para cada item. Só precisa citar os campos que importam.

Com valores soltos, escreva o valor ou uma comparação:

```js mongosh
db.provas.insertOne({ _id: 1, notas: [10, 4, 7, 4, 2] }).acknowledged
db.provas.updateOne({ _id: 1 }, { $pull: { notas: 4 } }).modifiedCount
db.provas.updateOne({ _id: 1 }, { $pull: { notas: { $lt: 5 } } }).modifiedCount
db.provas.findOne()
```

O resultado:

```text resposta
{ _id: 1, notas: [ 10, 7 ] }
```

O `$pull: { notas: 4 }` tirou os **dois** quatros, e não só o primeiro.

## Pela ponta

```js mongosh
db.fila.insertOne({ _id: 1, nomes: ["Ana", "Beto", "Caio", "Duda"] }).acknowledged
db.fila.updateOne({ _id: 1 }, { $pop: { nomes: -1 } }).modifiedCount
db.fila.updateOne({ _id: 1 }, { $pop: { nomes: 1 } }).modifiedCount
db.fila.findOne()
```

O resultado:

```text resposta
{ _id: 1, nomes: [ 'Beto', 'Caio' ] }
```

`-1` tira o **primeiro**; `1` tira o **último**.

## Uma relação de valores

```js mongosh
db.posts.insertOne({ _id: 1, marcas: ["novo", "promo", "verao", "promo"] }).acknowledged
db.posts.updateOne({ _id: 1 }, { $pullAll: { marcas: ["novo", "promo"] } }).modifiedCount
db.posts.findOne()
```

O resultado:

```text resposta
{ _id: 1, marcas: [ 'verao' ] }
```

## Resumo

| Quero tirar | Operador |
| --- | --- |
| Os que combinam com uma regra | `$pull` |
| O primeiro ou o último | `$pop` |
| Estes valores exatos | `$pullAll` |
| O item da posição 3 | Não há operador direto; use uma condição que só ele tenha |

> [!nao] Confundir com apagar a ficha
>
> `$pull` mexe **dentro** da ficha. Para apagar a ficha do banco, é [`deleteOne`](/conceitos/deleteone-e-deletemany).

> [!atencao] Dê um `_id` a cada item
>
> Com `{ _id: ObjectId(), produto: … }` em cada item, você tira ou muda exatamente aquele, mesmo que haja dois iguais. O Mongoose faz isso sozinho.
