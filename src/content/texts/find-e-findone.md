> [!definicao]
>
> **`find`** traz todas as fichas que combinam com um **filtro**. **`findOne`** traz só a primeira.

> [!analogia] Retrato falado
>
> "Procuro alguém de boné vermelho." Quem ouve compara cada pessoa com a descrição. Quanto mais detalhes você dá, **menos gente** combina. O filtro é o retrato falado da ficha.

```animacao
retrato-falado-mongodb
```

## As fichas

```js mongosh
db.produtos.insertMany([
  { _id: 1, nome: "Caneca", tipo: "cozinha", preco: 30 },
  { _id: 2, nome: "Prato", tipo: "cozinha", preco: 45 },
  { _id: 3, nome: "Boné", tipo: "roupa", preco: 50 },
  { _id: 4, nome: "Panela", tipo: "cozinha", preco: 120 }
]).acknowledged
```

## Todas as que combinam

```js mongosh
db.produtos.find({ tipo: "cozinha" })
```

O resultado:

```text resposta
[
  { _id: 1, nome: 'Caneca', tipo: 'cozinha', preco: 30 },
  { _id: 2, nome: 'Prato', tipo: 'cozinha', preco: 45 },
  { _id: 4, nome: 'Panela', tipo: 'cozinha', preco: 120 }
]
```

## Mais detalhes

A vírgula quer dizer **e também**:

```js mongosh
db.produtos.find({ tipo: "cozinha", preco: 45 })
```

O resultado:

```text resposta
[ { _id: 2, nome: 'Prato', tipo: 'cozinha', preco: 45 } ]
```

## Uma só

```js mongosh
db.produtos.findOne({ tipo: "cozinha" })
db.produtos.findOne({ tipo: "brinquedo" })
```

O resultado:

```text resposta
{ _id: 1, nome: 'Caneca', tipo: 'cozinha', preco: 30 }
null
```

O segundo devolveu `null`. No seu código, sempre pense no "e se não achar?".

## No Node.js

O `find` não traz as fichas na hora. Ele devolve um [cursor](/conceitos/cursor-do-mongodb), e você pede:

```js busca.mjs
import { MongoClient } from "mongodb";

const cliente = new MongoClient(process.env.MONGODB_URI);
const produtos = cliente.db().collection("produtos");

const cozinha = await produtos.find({ tipo: "cozinha" }).toArray();
console.log(cozinha.length, "itens de cozinha");

const produto = await produtos.findOne({ _id: 99 });
console.log(produto === null ? "não achei: responda 404" : produto.nome);
await cliente.close();
```

```bash
node busca.mjs
```

```text saída
3 itens de cozinha
não achei: responda 404
```

## Para quem vem do SQL

| SQL | MongoDB |
| --- | --- |
| `SELECT * FROM produtos` | `db.produtos.find()` |
| `… WHERE tipo = 'cozinha'` | `db.produtos.find({ tipo: "cozinha" })` |
| `… AND preco = 45` | `{ tipo: "cozinha", preco: 45 }` |
| `SELECT nome …` | [Projeção](/conceitos/projecao-no-mongodb) |

> [!nao] `find` sem `await` nem `toArray`
>
> `const lista = produtos.find()` guarda um cursor, e não uma lista. `lista.length` é `undefined`. Peça com `await … .toArray()`.

> [!atencao] A primeira qual?
>
> Sem ordenação, `findOne` devolve a primeira que o banco encontrar, e isso pode mudar. Se precisa da mais nova ou da mais barata, [ordene](/conceitos/ordenar-limitar-e-pular).
