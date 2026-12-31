> [!definicao]
>
> Uma **cola** com os comandos que **mudam** dados.

> [!analogia] Caixa de ferramentas aberta
>
> Cada peça no seu recorte: a chave de fenda ali, o alicate aqui. Você não procura. **Olha e pega**.

## Inserir

```js mongosh
db.p.insertOne({ _id: 1, nome: "Ana", tags: ["a"], itens: [{ sku: "x", qtd: 1 }] });
db.p.insertMany([{ _id: 2 }, { _id: 3 }], { ordered: false });
```

## Campos

| Quero | Comando |
| --- | --- |
| Pôr um valor | `{ $set: { nome: "Bia" } }` |
| Mudar dentro de outro | `{ $set: { "endereco.cep": "1" } }` |
| Tirar o campo | `{ $unset: { apelido: "" } }` |
| Trocar o nome do campo | `{ $rename: { fone: "telefone" } }` |
| Somar | `{ $inc: { visitas: 1 } }` |
| Multiplicar | `{ $mul: { preco: 1.1 } }` |
| Só se for menor, ou maior | `{ $min: { menor: 5 } }`, `{ $max: { maior: 9 } }` |
| A hora do servidor | `{ $currentDate: { alteradoEm: true } }` |
| Só ao criar | `{ $setOnInsert: { criadoEm: new Date() } }` |

## Listas

| Quero | Comando |
| --- | --- |
| Acrescentar no fim | `{ $push: { tags: "novo" } }` |
| Vários | `{ $push: { tags: { $each: ["b", "c"] } } }` |
| Só os 10 últimos | `{ $push: { log: { $each: [x], $slice: -10 } } }` |
| Sem repetir | `{ $addToSet: { tags: "novo" } }` |
| Tirar por valor | `{ $pull: { tags: "velho" } }` |
| Tirar por condição | `{ $pull: { itens: { qtd: 0 } } }` |
| Tirar o último | `{ $pop: { tags: 1 } }` |

## Mudar um item da lista

```js mongosh
// o que o filtro achou
db.p.updateOne({ _id: 1, "itens.sku": "x" }, { $inc: { "itens.$.qtd": 1 } });
// todos
db.p.updateOne({ _id: 1 }, { $inc: { "itens.$[].qtd": 1 } });
// os que servem na condição
db.p.updateOne({ _id: 1 }, { $set: { "itens.$[i].caro": true } }, { arrayFilters: [{ "i.qtd": { $gt: 2 } }] });
```

## Criar se não existir

```js mongosh
db.p.updateOne({ email: "a@b.c" }, { $set: { nome: "Ana" }, $setOnInsert: { criadoEm: new Date() } }, { upsert: true }).upsertedCount
```

O resultado:

```text resposta
1
```

Tenha um índice único em `email`: dois pedidos ao mesmo tempo podem criar duas fichas.

## Usar outro campo na conta

```js mongosh
db.p.updateMany({ itens: { $exists: true } }, [{ $set: { quantos: { $size: "$itens" }, nome: { $toUpper: "$nome" } } }]);
```

Os colchetes em volta avisam: é uma **agregação**, e `"$nome"` é o valor do campo.

## Mudar e receber

```js mongosh
db.p.findOneAndUpdate({ _id: 1 }, { $inc: { visitas: 1 } }, { returnDocument: "after", projection: { visitas: 1 } })
```

O resultado:

```text resposta
{ _id: 1, visitas: 1 }
```

## Várias de uma vez

```js mongosh
db.p.bulkWrite([
  { insertOne: { document: { _id: 9 } } },
  { updateOne: { filter: { _id: 9 }, update: { $set: { ok: true } } } },
  { deleteOne: { filter: { _id: 9 } } },
], { ordered: true }).deletedCount
```

## Apagar

```js mongosh
db.p.deleteOne({ _id: 2 });
db.p.deleteMany({ ativo: false });
db.p.findOneAndDelete({ _id: 3 });
db.velha.drop();
```

> [!nao] `updateOne(filtro, { nome: "Bia" })`
>
> Sem o `$set`, dá erro. Quem quer trocar a ficha **inteira** usa `replaceOne`. E `deleteMany({})` apaga tudo: rode antes um `countDocuments` com o mesmo filtro.

> [!atencao] Leia a resposta
>
> `matchedCount: 0` é filtro errado. `matchedCount: 1, modifiedCount: 0` é que já estava assim.
