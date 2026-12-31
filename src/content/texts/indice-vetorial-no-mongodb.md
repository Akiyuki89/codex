> [!definicao]
>
> Um **índice vetorial** organiza os vetores para achar os **mais próximos** de outro sem comparar com todos. O padrão, chamado **HNSW**, é uma rede em que cada vetor conhece alguns vizinhos.

> [!analogia] Pedir informação na rua
>
> Você procura uma padaria escondida e pergunta a alguém. Essa pessoa aponta para quem mora **mais perto** de lá. A próxima também. Em cinco conversas, você chega, sem bater em **todas as portas** da cidade.

```animacao
informacao-na-rua-mongodb
```

## Criar

O `vetores.mjs` é o do artigo sobre [embeddings](/conceitos/embeddings-no-mongodb).

```js indice.mjs
import { MongoClient } from "mongodb";
import { vetorizar } from "./vetores.mjs";

const cliente = new MongoClient(process.env.MONGODB_URI);
const receitas = cliente.db().collection("receitas");

const textos = ["Bolo de cenoura", "Sopa de legumes", "Suco de laranja", "Pão de queijo"];
const vetores = await vetorizar(textos);
await receitas.insertMany(textos.map((texto, i) => ({ texto, tipo: i === 2 ? "bebida" : "comida", vetor: vetores[i] })));

await receitas.createSearchIndex({
  name: "vetores",
  type: "vectorSearch",
  definition: {
    fields: [
      { type: "vector", path: "vetor", numDimensions: 384, similarity: "cosine" },
      { type: "filter", path: "tipo" },
    ],
  },
});

let indice;
do {
  await new Promise((r) => setTimeout(r, 500));
  [indice] = await receitas.listSearchIndexes("vetores").toArray();
} while (!indice.queryable);
console.log(indice.name, indice.status);
await cliente.close();
```

```bash
node indice.mjs
```

```text saída
vetores READY
```

## Os campos

| Campo | O que pôr |
| --- | --- |
| `numDimensions` | O tamanho do vetor do **seu modelo**. Aqui, 384. O máximo é 8.192 |
| `similarity` | `cosine` na dúvida; `dotProduct` para vetores normalizados; `euclidean` se o modelo pedir |
| `type: "filter"` | Um campo comum, para [filtrar antes](/conceitos/filtrar-antes-da-busca-vetorial) |
| `quantization` | Encolhe os vetores. Veja [quantização](/conceitos/quantizacao-de-vetores) |

## Rede ou lista

```ramos
indexingMethod
hnsw (padrão) -> A rede de vizinhos. Muito rápida, e pode deixar passar um ou outro
flat -> Uma lista, medida inteira. Boa quando cada busca olha poucos vetores, como em um sistema com milhares de clientes pequenos
```

## Ele mora na memória

A conta de quanto ocupa: `quantidade × dimensões × 4 bytes`.

| Fichas | 384 números | 1.536 números |
| --- | --- | --- |
| 100 mil | 0,15 GB | 0,6 GB |
| 1 milhão | 1,5 GB | 6 GB |
| 10 milhões | 15 GB | 61 GB |

Mais a rede de vizinhos. Se não couber na memória do [`mongot`](/conceitos/mongot-no-servidor-proprio), a busca fica lenta. Modelos com menos dimensões e a quantização são as duas saídas.

> [!nao] Dimensão errada
>
> Fichas com um vetor de **outro tamanho** ficam de fora do índice, sem avisar. Se a contagem não bate, confira: `db.receitas.find({ $expr: { $ne: [{ $size: "$vetor" }, 384] } })`.

> [!atencao] Um índice, vários campos
>
> O mesmo índice pode ter dois vetores, como um do título e outro da foto. Cada busca escolhe um, pelo `path`.
