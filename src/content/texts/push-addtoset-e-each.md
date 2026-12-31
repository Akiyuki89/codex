> [!definicao]
>
> **`$push`** acrescenta um valor no fim da lista. **`$addToSet`** acrescenta só se ele ainda não estiver lá.

> [!analogia] Fila e lista de convidados
>
> Na fila do sorvete, a mesma pessoa pode entrar duas vezes. Na lista da festa, não: se o nome já está lá, o porteiro **não escreve de novo**.

```animacao
fila-e-convidados-mongodb
```

## Acrescentar

```js mongosh
db.posts.insertOne({ _id: 1, titulo: "Olá" }).acknowledged
db.posts.updateOne({ _id: 1 }, { $push: { comentarios: { quem: "Ana", texto: "Gostei!" } } }).modifiedCount
db.posts.updateOne({ _id: 1 }, { $addToSet: { marcas: "novo" } }).modifiedCount
db.posts.updateOne({ _id: 1 }, { $addToSet: { marcas: "novo" } }).modifiedCount
db.posts.findOne({ _id: 1 })
```

O resultado:

```text resposta
1
1
0
{
  _id: 1,
  titulo: 'Olá',
  comentarios: [ { quem: 'Ana', texto: 'Gostei!' } ],
  marcas: [ 'novo' ]
}
```

O terceiro número é `0`: "novo" já estava na lista, então nada mudou. E as duas listas nasceram sozinhas.

## Vários de uma vez

Olhe a diferença:

```js mongosh
db.teste.insertOne({ _id: 1, a: [], b: [] }).acknowledged
db.teste.updateOne({ _id: 1 }, {
  $push: { a: ["x", "y"], b: { $each: ["x", "y"] } }
}).modifiedCount
db.teste.findOne()
```

O resultado:

```text resposta
{ _id: 1, a: [ [ 'x', 'y' ] ], b: [ 'x', 'y' ] }
```

Sem `$each`, a lista inteira entrou como **um item só**. Com `$each`, entraram os dois itens.

## No começo, no meio, em ordem

O `$push` com `$each` aceita ajudantes:

| Ajudante | Faz |
| --- | --- |
| `$position: 0` | Coloca no começo |
| `$sort: -1` | Ordena a lista depois de acrescentar |
| `$slice: -10` | Fica só com [os últimos 10](/conceitos/slice-em-arrays-do-mongodb) |

```js mongosh
db.placar.updateOne({ _id: "Ana" }, {
  $push: { notas: { $each: [7, 9, 3], $sort: -1 } }
}, { upsert: true }).upsertedCount
db.placar.findOne()
```

O resultado:

```text resposta
1
{ _id: 'Ana', notas: [ 9, 7, 3 ] }
```

## Quando o "repetido" não é repetido

O `$addToSet` compara o item **inteiro**. Com fichas, qualquer diferença faz dele outro item:

```js mongosh
db.festa.insertOne({ _id: 1, convidados: [{ nome: "Bia", vai: false }] }).acknowledged
db.festa.updateOne({ _id: 1 }, { $addToSet: { convidados: { nome: "Bia", vai: true } } }).modifiedCount
db.festa.findOne().convidados
```

O resultado:

```text resposta
1
[ { nome: 'Bia', vai: false }, { nome: 'Bia', vai: true } ]
```

Bia entrou duas vezes. Para impedir, coloque a condição no filtro: `{ _id: 1, "convidados.nome": { $ne: "Bia" } }` com `$push`.

> [!nao] Comentários sem fim na mesma ficha
>
> O `$push` é tão prático que a lista cresce até pesar. Se não há um teto, faça [outra coleção](/conceitos/arrays-sem-limite).

> [!atencao] Contar junto
>
> `$push` e `$inc` no mesmo comando mantêm um contador certo: `{ $push: { comentarios: c }, $inc: { totalComentarios: 1 } }`. Assim a tela mostra o total sem abrir a lista.
