> [!definicao]
>
> **Filtrar antes** é dizer ao `$vectorSearch` em quais fichas procurar. Ele acha os mais próximos **dentro** desse grupo.

> [!analogia] Restaurantes abertos agora
>
> Você pede os três restaurantes mais parecidos com o seu favorito. O amigo dá três nomes... e os **três estão fechados**. Se tivesse perguntado "entre os **abertos agora**", teria onde jantar.

```animacao
restaurantes-abertos-mongodb
```

## O índice precisa conhecer o campo

```js trecho
fields: [
  { type: "vector", path: "vetor", numDimensions: 384, similarity: "cosine" },
  { type: "filter", path: "vegano" },
  { type: "filter", path: "preco" },
]
```

## Antes e depois

```js filtrar.mjs
import { MongoClient } from "mongodb";
import { vetorizar } from "./vetores.mjs";

const cliente = new MongoClient(process.env.MONGODB_URI);
const pratos = cliente.db().collection("pratos");
const [queryVector] = await vetorizar(["sobremesa de chocolate"]);
const base = { index: "vetores", path: "vetor", queryVector, numCandidates: 50, limit: 2 };
const nomes = async (etapas) => (await pratos.aggregate(etapas).toArray()).map((p) => p.nome);

console.log("depois:", await nomes([{ $vectorSearch: base }, { $match: { vegano: true } }]));
console.log("antes: ", await nomes([{ $vectorSearch: { ...base, filter: { vegano: true } } }]));
console.log("junto: ", await nomes([{ $vectorSearch: { ...base, filter: { vegano: true, preco: { $lt: 20 } } } }]));

await pratos.aggregate([{ $vectorSearch: { ...base, filter: { nome: "Salada" } } }]).toArray()
  .catch((e) => console.log("erro:", e.message.split(" :: ").at(-1).slice(0, 60)));
await cliente.close();
```

```bash
node filtrar.mjs
```

```text saída
depois: []
antes:  [ 'Mousse de cacau com abacate', 'Salada de folhas' ]
junto:  [ 'Mousse de cacau com abacate' ]
erro: Path 'nome' needs to be indexed as filter
```

Filtrando **depois**, os dois mais próximos eram bolos com leite. Os dois saíram, e não sobrou nada. Filtrando **antes**, vieram os veganos.

O último pedido usa um campo que não está no índice, e por isso falha.

## O que dá para usar

- Igual, diferente, maior, menor, `$in`, `$nin`, `$and`, `$or`, `$not`.
- Texto, número, data, verdadeiro ou falso, `ObjectId` e UUID.
- Não dá: expressão regular e `$text`.

## Vários clientes no mesmo índice

```js trecho
filter: { clienteId: sessao.clienteId }
```

Sem isso, a pergunta de uma empresa pode trazer o documento de **outra**. O valor vem da sessão, no servidor, e nunca do que o navegador mandou.

```ramos
Um cliente gigante e mil pequenos?
Filtro pelo cliente -> Funciona para quase todos
O filtro deixa pouquíssimas fichas -> Pense no índice flat
Um cliente com regras próprias -> Uma coleção só dele
```

> [!nao] Pré-filtro com intervalo enorme
>
> Um filtro que aceita 99% das fichas só atrasa. E um que aceita 0,01% faz a rede de vizinhos andar muito até achar alguém. Meça com os seus dados.

> [!atencao] Filtre pela data também
>
> Notícias, avisos e preços envelhecem. `filter: { publicadoEm: { $gte: inicio } }` evita respostas certas, mas do ano passado.
