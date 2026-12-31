> [!definicao]
>
> **Quantizar** é guardar uma versão **resumida** do vetor no índice. A rede de vizinhos ocupa menos memória e responde mais depressa.

> [!analogia] Foto em miniatura
>
> Para achar uma foto entre dez mil, você olha as **miniaturas**. São borradas, mas dá para separar as vinte candidatas. Aí, sim, abre essas vinte em **tamanho real** e escolhe.

```animacao
foto-em-miniatura-mongodb
```

## Os três jeitos

| `quantization` | Cada número vira | Memória do `mongot`, segundo a documentação |
| --- | --- | --- |
| `none` | 4 bytes | O normal |
| `scalar` | 1 byte | 3,75 vezes menor |
| `binary` | 1 bit: positivo ou negativo | 24 vezes menor |

Uma palavra no índice resolve. Nem a busca nem as fichas mudam:

```js trecho
{ type: "vector", path: "vetor", numDimensions: 384, similarity: "cosine", quantization: "scalar" }
```

## Quanto se perde

Criei 1.200 frases, três índices e 40 perguntas. Para cada pergunta, comparei os dez primeiros com os dez da busca **exata**:

```js medir.mjs
import { MongoClient } from "mongodb";
import { vetorizar } from "./vetores.mjs";

const quem = ["o gato", "a médica", "um turista", "meu avô", "a professora", "o cozinheiro", "uma criança", "o vizinho", "a cantora", "um pescador"];
const faz = ["perdeu", "comprou", "consertou", "esqueceu", "vendeu", "procurou", "encontrou", "pintou", "emprestou", "guardou", "quebrou", "limpou"];
const que = ["o barco", "uma bicicleta", "o livro", "a janela", "o guarda-chuva", "um relógio", "a panela", "o violão", "a mala", "o telefone"];
const frases = quem.flatMap((a) => faz.flatMap((b) => que.map((c) => `${a} ${b} ${c}`)));

const cliente = new MongoClient(process.env.MONGODB_URI);
const frasesDb = cliente.db().collection("frases");
const vetores = [];
for (let i = 0; i < frases.length; i += 200) vetores.push(...await vetorizar(frases.slice(i, i + 200)));
await frasesDb.insertMany(frases.map((t, i) => ({ _id: i, t, vetor: vetores[i] })));

const tipos = ["none", "scalar", "binary"];
for (const quantization of tipos) {
  await frasesDb.createSearchIndex({ name: quantization, type: "vectorSearch", definition: { fields: [
    { type: "vector", path: "vetor", numDimensions: 384, similarity: "cosine", quantization },
  ] } });
}
while (!(await frasesDb.listSearchIndexes().toArray()).every((i) => i.queryable)) await new Promise((r) => setTimeout(r, 500));

const perguntas = await vetorizar(Array.from({ length: 40 }, (_, i) => `${quem[i % 10]} achou ${que[(i * 7) % 10]} na rua ${i}`));
const dez = async (index, queryVector, extra) => (await frasesDb.aggregate([
  { $vectorSearch: { index, path: "vetor", queryVector, limit: 10, ...extra } }, { $project: { _id: 1 } },
]).toArray()).map((x) => x._id);

for (const tipo of tipos) {
  let certos = 0;
  for (const q of perguntas) {
    const exatos = new Set(await dez("none", q, { exact: true }));
    certos += (await dez(tipo, q, { numCandidates: 100 })).filter((id) => exatos.has(id)).length;
  }
  console.log(tipo.padEnd(7), (certos / 4).toFixed(1) + "% iguais à busca exata");
}
await cliente.close();
```

```bash
node medir.mjs
```

```text saída
none    100.0% iguais à busca exata
scalar  99.0% iguais à busca exata
binary  100.0% iguais à busca exata
```

São poucas frases, e muito parecidas entre si. Faça essa mesma conta com os **seus** textos: é o único número que vale.

## Por que a binária não erra tudo

Ela escolhe as candidatas com os bits e depois **reordena** (*rescoring*) usando os vetores completos, que ficam no disco. Por isso, na binária, um `numCandidates` maior ajuda bastante.

```ramos
Qual escolher?
Menos de 100 mil vetores -> Nenhuma. Deixe simples
Modelo com poucas dimensões, como 384 -> Escalar
Modelo com 1.024 ou mais -> Binária, com numCandidates alto
Já recebo o vetor pequeno do modelo -> Guarde como int8 e deixe none
```

> [!nao] O tamanho no painel não caiu
>
> O painel soma tudo, inclusive os vetores completos no **disco**. O que cai é a **memória**, e é ela que custa caro.

> [!atencao] Antes de quantizar, corte
>
> Alguns modelos deixam usar só as primeiras 256 ou 512 dimensões, com pouca perda. Menos números, e cada um menor: as duas economias se multiplicam.
