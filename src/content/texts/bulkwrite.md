> [!definicao]
>
> **`bulkWrite`** envia uma lista de operações, de tipos diferentes, em **um pedido só**.

> [!analogia] Lista para o despachante
>
> Você tem cinco assuntos no cartório. Pode ir cinco vezes. Ou entrega **uma lista** ao despachante: "registre este, corrija aquele, cancele o outro". Ele volta com um resumo.

```animacao
lista-do-despachante-mongodb
```

## Uma lista misturada

```js mongosh
db.produtos.insertMany([{ _id: 1, nome: "Caneca", preco: 30 }, { _id: 2, nome: "Boné", preco: 50 }]).acknowledged
db.produtos.bulkWrite([
  { insertOne: { document: { _id: 3, nome: "Mochila", preco: 180 } } },
  { updateOne: { filter: { _id: 1 }, update: { $set: { preco: 35 } } } },
  { updateOne: { filter: { _id: 9 }, update: { $set: { nome: "Chaveiro" } }, upsert: true } },
  { deleteOne: { filter: { _id: 2 } } }
])
```

O resultado:

```text resposta
true
{
  acknowledged: true,
  insertedCount: 1,
  insertedIds: { '0': 3 },
  matchedCount: 1,
  modifiedCount: 1,
  deletedCount: 1,
  upsertedCount: 1,
  upsertedIds: { '2': 9 }
}
```

O resumo diz quantas nasceram, mudaram e saíram.

## Onde ele brilha

O `updateMany` aplica a **mesma** mudança a muitas fichas. Quando cada ficha recebe um valor **diferente**, é aqui:

```js precos.mjs
import { MongoClient } from "mongodb";

const cliente = new MongoClient(process.env.MONGODB_URI);
const produtos = cliente.db().collection("precos");

const tabela = [
  { codigo: "A", preco: 10 },
  { codigo: "B", preco: 22 },
  { codigo: "C", preco: 35 },
];

const resultado = await produtos.bulkWrite(
  tabela.map(({ codigo, preco }) => ({
    updateOne: { filter: { _id: codigo }, update: { $set: { preco } }, upsert: true },
  })),
  { ordered: false },
);

console.log("criados:", resultado.upsertedCount, "alterados:", resultado.modifiedCount);
await cliente.close();
```

```bash
node precos.mjs
```

```text saída
criados: 3 alterados: 0
```

`ordered: false` deixa o banco [seguir depois de um erro](/conceitos/insercao-em-ordem-e-fora-de-ordem) e trabalhar em paralelo.

## Várias coleções em um pedido

A partir da versão 8, o **cliente** também tem `bulkWrite`, e cada operação diz a sua coleção:

```js varias.mjs
import { MongoClient } from "mongodb";

const cliente = new MongoClient(process.env.MONGODB_URI);
const banco = cliente.db().databaseName;

const resultado = await cliente.bulkWrite([
  { name: "insertOne", namespace: `${banco}.pedidos`, document: { _id: 1, total: 65 } },
  { name: "updateOne", namespace: `${banco}.clientes`, filter: { _id: "Bia" }, update: { $inc: { compras: 1 } }, upsert: true },
]);

console.log(resultado.insertedCount, resultado.upsertedCount);
await cliente.close();
```

```bash
node varias.mjs
```

```text saída
1 1
```

> [!nao] Achar que é uma transação
>
> Um pedido só **não** quer dizer tudo ou nada. Se a terceira falhar, as duas primeiras já valeram. Para desfazer junto, use uma [transação](/conceitos/transacao-com-varios-documentos).

> [!atencao] O tamanho do envelope
>
> De 500 a alguns milhares por vez costuma ser um bom ponto. Um envelope gigante ocupa memória no programa, e um erro no meio fica difícil de entender.
