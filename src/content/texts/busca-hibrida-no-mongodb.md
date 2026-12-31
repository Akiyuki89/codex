> [!definicao]
>
> **Busca híbrida** é fazer a busca por **palavras** e a busca por **sentido** ao mesmo tempo e juntar os resultados. O **`$rankFusion`** faz isso em uma etapa.

> [!analogia] Dois jurados
>
> Um jurado é rigoroso com a **técnica**. O outro sente a **emoção**. Cada um faz a sua lista, do primeiro ao último. Vence quem está bem colocado **nas duas**, e não quem um amou e o outro nem viu.

```animacao
dois-jurados-mongodb
```

## As três buscas

```js hibrida.mjs
import { MongoClient } from "mongodb";
import { vetorizar } from "./vetores.mjs";

const cliente = new MongoClient(process.env.MONGODB_URI);
const produtos = cliente.db().collection("produtos");
const nomes = async (etapas) => (await produtos.aggregate([...etapas, { $limit: 3 }]).toArray()).map((p) => p.nome);

for (const pergunta of ["algo para manter o café quente", "GT-500"]) {
  const [queryVector] = await vetorizar([pergunta]);
  const palavras = [{ $search: { text: { query: pergunta, path: "nome" } } }, { $limit: 20 }];
  const sentido = [{ $vectorSearch: { index: "vetores", path: "vetor", queryVector, numCandidates: 100, limit: 20 } }];

  console.log(`\n${pergunta}`);
  console.log("  palavras:", await nomes(palavras));
  console.log("  sentido: ", await nomes(sentido));
  console.log("  juntas:  ", await nomes([
    { $rankFusion: { input: { pipelines: { palavras, sentido } }, combination: { weights: { palavras: 1, sentido: 1 } } } },
  ]));
}
await cliente.close();
```

```bash
node hibrida.mjs
```

```text saída

algo para manter o café quente
  palavras: []
  sentido:  [
  'Garrafa térmica GT-500',
  'Luminária de mesa LM-10',
  'Tampa de reposição para GT-500'
]
  juntas:   [
  'Garrafa térmica GT-500',
  'Luminária de mesa LM-10',
  'Tampa de reposição para GT-500'
]

GT-500
  palavras: [ 'Garrafa térmica GT-500', 'Tampa de reposição para GT-500' ]
  sentido:  [
  'Tampa de reposição para GT-500',
  'Garrafa térmica GT-500',
  'Tênis de corrida TC-42'
]
  juntas:   [
  'Tampa de reposição para GT-500',
  'Garrafa térmica GT-500',
  'Tênis de corrida TC-42'
]
```

"Algo para manter o café quente" não tem nenhuma palavra importante em comum com a garrafa: só o **sentido** ajuda. Já "GT-500" é um código, e a busca por palavras traz exatamente os dois que o têm.

## Como as listas se juntam

O `$rankFusion` ignora as notas e olha a **posição**. Cada lista dá `peso / (60 + posição)` pontos:

| Produto | Palavras | Sentido | Pontos |
| --- | --- | --- | --- |
| A | 1º | 3º | 1/61 + 1/63 = 0,0323 |
| B | não apareceu | 1º | 1/61 = 0,0164 |

Usar a posição resolve um problema: as notas das duas buscas têm **escalas diferentes**, e somá-las não faria sentido.

O **`$scoreFusion`** usa as notas, depois de ajustá-las para a mesma escala. Serve quando importa **o quanto** um resultado é melhor que o outro.

## Pesos

```ramos
Quem deve pesar mais?
Loja de peças, com códigos -> Palavras
Central de ajuda, com perguntas inteiras -> Sentido
Não sei -> 1 e 1. Depois, meça com buscas reais
```

## Reordenar os finalistas

Um **reranker** é um modelo que lê a pergunta e cada resultado **juntos**, e dá uma nota melhor. É mais lento: use só nos 20 ou 50 primeiros. No Atlas, com o MongoDB 9.0, existe a etapa `$rerank`, que é paga por uso.

> [!nao] "$rankFusion is not allowed..."
>
> Ela precisa ser a **primeira** etapa, e cada lista só pode **escolher e ordenar** fichas: `$search`, `$vectorSearch`, `$match`, `$sort`, `$limit`. Mudar campos fica para depois.

> [!atencao] Veja quem deu os pontos
>
> Com `scoreDetails: true`, cada ficha pode mostrar a posição em cada lista, por `{ $meta: "scoreDetails" }`. É o jeito de entender um resultado estranho.
