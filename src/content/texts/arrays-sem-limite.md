> [!definicao]
>
> Um **array sem limite** é uma lista que ganha itens para sempre, sem um teto conhecido. É o erro de modelagem mais comum no MongoDB.

> [!analogia] Mochila que só enche
>
> Todo dia você põe um caderno na mochila e nunca tira. Em março, dói o ombro. Em agosto, ela não fecha. E o problema não é o último caderno. É que você **carrega todos** para usar um.

```animacao
mochila-que-so-enche-mongodb
```

## Sentir o peso

A mesma mudança pequena, em uma ficha leve e em uma pesada:

```js peso.mjs
import { MongoClient } from "mongodb";

const cliente = new MongoClient(process.env.MONGODB_URI);
const posts = cliente.db().collection("posts");
const comentario = (i) => ({ quem: `pessoa ${i}`, texto: "um comentário de tamanho comum" });

await posts.insertMany([
  { _id: "leve", comentarios: Array.from({ length: 10 }, (_, i) => comentario(i)) },
  { _id: "pesado", comentarios: Array.from({ length: 100_000 }, (_, i) => comentario(i)) },
]);

async function medir(_id) {
  const inicio = performance.now();
  for (let i = 0; i < 15; i++) await posts.updateOne({ _id }, { $push: { comentarios: comentario(i) } });
  return performance.now() - inicio;
}

await medir("leve");
const leve = await medir("leve");
const pesado = await medir("pesado");
console.log(pesado > leve * 3 ? "o pesado foi mais de 3 vezes mais lento" : `quase igual: ${leve} ${pesado}`);
await cliente.close();
```

```bash
node peso.mjs
```

```text saída
o pesado foi mais de 3 vezes mais lento
```

Acrescentar **um** comentário obriga o banco a trabalhar com a ficha inteira, de vários MB.

## Achar as listas perigosas

```js mongosh
db.posts.aggregate([
  { $project: { itens: { $size: "$comentarios" }, kb: { $round: [{ $divide: [{ $bsonSize: "$$ROOT" }, 1024] }, 0] } } },
  { $sort: { itens: -1 } }, { $limit: 3 }
])
```

O resultado:

```text resposta
[
  { _id: 'pesado', itens: 100015, kb: 7597 },
  { _id: 'leve', itens: 40, kb: 3 }
]
```

Rode isso nas suas coleções. O sinal ruim é uma ficha **muito** maior que as outras.

## As saídas

```ramos
Como a lista é usada?
A tela mostra só os últimos -> Subconjunto: os últimos dentro, todos fora
Itens são editados e buscados um a um -> Outra coleção
São medições ou mensagens em ordem -> Balde ou séries temporais
O histórico antigo não interessa -> $slice corta os velhos
```

## Fichas grandes sem lista

O mesmo peso aparece com um campo enorme: um PDF em Base64, o HTML de uma página, a resposta inteira de uma API "para o caso de precisar". Pergunte quem lê aquilo. Se ninguém lê, não guarde.

> [!nao] "São só alguns itens por dia"
>
> Dez por dia, durante cinco anos, são 18 mil. O teste com três itens nunca vai mostrar isso.

> [!atencao] Existe um valor de corte?
>
> Não há número mágico. Muitas equipes acendem a luz amarela perto de umas **centenas** de itens ou 100 KB, e param para pensar antes de passar disso.
