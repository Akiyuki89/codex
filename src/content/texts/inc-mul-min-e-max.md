> [!definicao]
>
> Estes operadores mandam o **banco** fazer a conta: somar (`$inc`), multiplicar (`$mul`), ficar com o maior (`$max`) ou com o menor (`$min`).

> [!analogia] Placar do jogo
>
> Dois mesários olham o placar: 10. Cada um viu um ponto. Os dois apagam e escrevem 11. O certo era 12! Melhor é cada um gritar "**mais um**", e uma pessoa só mexer no placar.

```animacao
placar-do-jogo-mongodb
```

## Somar e diminuir

```js mongosh
db.posts.insertOne({ _id: 1, curtidas: 10 }).acknowledged
db.posts.updateOne({ _id: 1 }, { $inc: { curtidas: 1 } }).modifiedCount
db.posts.updateOne({ _id: 1 }, { $inc: { curtidas: -3, visitas: 1 } }).modifiedCount
db.posts.findOne({ _id: 1 })
```

O resultado:

```text resposta
{ _id: 1, curtidas: 8, visitas: 1 }
```

`visitas` não existia. O `$inc` parte do zero.

## Por que não fazer a conta no programa

```js corrida.mjs
import { MongoClient } from "mongodb";

const cliente = new MongoClient(process.env.MONGODB_URI);
const posts = cliente.db().collection("corrida");
await posts.insertMany([{ _id: "no programa", n: 0 }, { _id: "no banco", n: 0 }]);

async function lerSomarGravar() {
  const post = await posts.findOne({ _id: "no programa" });
  await posts.updateOne({ _id: "no programa" }, { $set: { n: post.n + 1 } });
}
const pedirSoma = () => posts.updateOne({ _id: "no banco" }, { $inc: { n: 1 } });

await Promise.all(Array.from({ length: 200 }, lerSomarGravar));
await Promise.all(Array.from({ length: 200 }, pedirSoma));

const certo = await posts.findOne({ _id: "no banco" });
const errado = await posts.findOne({ _id: "no programa" });
console.log("com $inc:", certo.n);
console.log("lendo e gravando perdeu curtidas?", errado.n < 200 ? "sim" : "não");
await cliente.close();
```

```bash
node corrida.mjs
```

```text saída
com $inc: 200
lendo e gravando perdeu curtidas? sim
```

Foram 200 curtidas ao mesmo tempo. Com `$inc`, contou todas.

## Vender sem vender o que não tem

Ponha a condição no **filtro**:

```js mongosh
db.produtos.insertOne({ _id: "caneca", estoque: 1 }).acknowledged
db.produtos.updateOne({ _id: "caneca", estoque: { $gte: 1 } }, { $inc: { estoque: -1 } }).modifiedCount
db.produtos.updateOne({ _id: "caneca", estoque: { $gte: 1 } }, { $inc: { estoque: -1 } }).modifiedCount
```

O resultado:

```text resposta
1
0
```

A primeira venda deu certo. A segunda devolveu `0`: ninguém combinou com "tem pelo menos 1". O estoque nunca fica negativo.

## Reajuste e recordes

```js mongosh
db.jogos.insertOne({ _id: "Ana", pontos: 100, recorde: 80, melhorTempo: 42 }).acknowledged
db.jogos.updateOne({ _id: "Ana" }, {
  $mul: { pontos: 1.5 }, $max: { recorde: 95 }, $min: { melhorTempo: 50 }
}).modifiedCount
db.jogos.findOne()
```

O resultado:

```text resposta
{ _id: 'Ana', pontos: 150, recorde: 95, melhorTempo: 42 }
```

O recorde subiu para 95. O melhor tempo ficou em 42, porque 50 é pior.

> [!nao] `$inc` em texto
>
> `{ estoque: "8" }` com `$inc` dá erro: `Cannot apply $inc to a value of non-numeric type`. O número foi guardado [como texto](/conceitos/textos-numeros-e-booleanos-no-mongodb).

> [!atencao] Uma ficha, muita disputa
>
> Mil curtidas por segundo no mesmo post fazem fila na mesma ficha. Nesses casos, some no programa por alguns segundos e grave de uma vez.
