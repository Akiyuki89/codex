> [!definicao]
>
> **`insertOne`** guarda uma ficha. **`insertMany`** guarda várias de uma vez, em uma conversa só com o banco.

> [!analogia] Compras do mercado
>
> Dez sacolas no carro. Você pode subir a escada dez vezes, com uma sacola em cada. Ou levar **todas no elevador**. As compras são as mesmas. O que muda é o número de viagens.

```animacao
compras-do-mercado-mongodb
```

## Uma ficha

```js mongosh
db.produtos.insertOne({ nome: "Caneca", preco: 30 })
```

O resultado:

```text resposta
{
  acknowledged: true,
  insertedId: ObjectId('6b35fe45cc1ad04239350ff8')
}
```

## Várias fichas

```js mongosh
db.produtos.insertMany([
  { _id: "bone", nome: "Boné", preco: 50 },
  { _id: "mochila", nome: "Mochila", preco: 180 }
])
```

O resultado:

```text resposta
{ acknowledged: true, insertedIds: { '0': 'bone', '1': 'mochila' } }
```

Repare nos **colchetes**: é uma lista. `insertedIds` diz o `_id` de cada uma, na ordem.

## Quanto custa cada viagem

Este programa guarda 2.000 fichas de um em um, e depois todas juntas:

```js compara.mjs
import { MongoClient } from "mongodb";

const cliente = new MongoClient(process.env.MONGODB_URI);
const banco = cliente.db();
const fichas = Array.from({ length: 2000 }, (_, i) => ({ numero: i }));

let inicio = performance.now();
for (const ficha of fichas) await banco.collection("um").insertOne({ ...ficha });
const umPorUm = performance.now() - inicio;

inicio = performance.now();
await banco.collection("todos").insertMany(fichas);
const deUmaVez = performance.now() - inicio;

console.log(`insertMany foi ${Math.floor(umPorUm / deUmaVez / 10) * 10}+ vezes mais rápido`);
await cliente.close();
```

```bash
node compara.mjs
```

```text saída
insertMany foi 210+ vezes mais rápido
```

O número muda de computador para computador. Aqui o banco está ao lado; com ele em outra cidade, cada viagem demora ainda mais, e a diferença cresce.

## Listas enormes

O driver corta a lista em pacotes sozinho: cada pacote leva até 100 mil fichas ou 48 MB. Mesmo assim, não junte um milhão de fichas na memória do seu programa. Vá de mil em mil:

```js importa.mjs
async function guardarEmBlocos(colecao, fichas, tamanho = 1000) {
  let bloco = [];
  for await (const ficha of fichas) {
    bloco.push(ficha);
    if (bloco.length === tamanho) {
      await colecao.insertMany(bloco);
      bloco = [];
    }
  }
  if (bloco.length > 0) await colecao.insertMany(bloco);
}
```

> [!nao] Esquecer o `await`
>
> O programa segue sem esperar, e pode fechar a conexão antes de guardar. Pior: se der erro, ninguém fica sabendo. Todo comando do driver precisa de `await`.

> [!atencao] O driver muda o seu objeto
>
> Depois do `insertOne(ficha)`, o objeto `ficha` do seu programa ganhou um `_id`. Inserir o **mesmo objeto** de novo dá erro de chave repetida. Por isso o exemplo usou `{ ...ficha }`, que faz uma cópia.
