> [!definicao]
>
> Um **embedding** é uma lista de números que representa o **sentido** de um texto. Quem a calcula é um modelo de inteligência artificial. Textos de sentido parecido ganham listas parecidas.

> [!analogia] Endereço no mapa dos assuntos
>
> Imagine uma cidade em que cada **ideia** tem um endereço. "Navio" e "barco" moram na mesma rua. "Bolo de cenoura" fica em outro bairro. O embedding é o endereço. Para achar algo parecido, você olha **a vizinhança**.

```animacao
bairro-das-ideias-mongodb
```

## Calcular

Há serviços pagos que fazem isso pela internet. Este modelo é gratuito, entende português e roda no seu computador:

```js vetores.mjs
import { pipeline } from "@huggingface/transformers";

export const MODELO = "Xenova/paraphrase-multilingual-MiniLM-L12-v2"; // 384 números
const extrair = await pipeline("feature-extraction", MODELO, { dtype: "q8" });

export async function vetorizar(textos) {
  return (await extrair(textos, { pooling: "mean", normalize: true })).tolist();
}

export const parecidos = (a, b) => a.reduce((soma, v, i) => soma + v * b[i], 0);
```

```js comparar.mjs
import { vetorizar, parecidos } from "./vetores.mjs";

const [filme, navio, bolo] = await vetorizar([
  "um filme sobre o mar",
  "navio perdido na tempestade",
  "receita de bolo de cenoura",
]);
console.log("tamanho:", filme.length, "começo:", filme.slice(0, 3).map((n) => n.toFixed(3)));
console.log("filme do mar e navio:", parecidos(filme, navio).toFixed(2));
console.log("filme do mar e bolo: ", parecidos(filme, bolo).toFixed(2));
```

```bash
npm install @huggingface/transformers mongodb
node comparar.mjs
```

```text saída
tamanho: 384 começo: [ '-0.000', '0.044', '0.020' ]
filme do mar e navio: 0.48
filme do mar e bolo:  0.14
```

"Filme sobre o mar" e "navio na tempestade" não têm **nenhuma palavra** em comum. Mesmo assim, ficaram próximos.

Na primeira vez, o programa baixa o modelo, com cerca de 120 MB.

## Guardar

```js guardar.mjs
import { Binary, MongoClient } from "mongodb";
import { vetorizar, MODELO } from "./vetores.mjs";

const cliente = new MongoClient(process.env.MONGODB_URI);
const receitas = cliente.db().collection("receitas");

const textos = ["Bolo de cenoura com chocolate", "Sopa de legumes para dias frios"];
const vetores = await vetorizar(textos);
await receitas.insertMany(textos.map((texto, i) => ({
  texto,
  vetor: Binary.fromFloat32Array(new Float32Array(vetores[i])),
  modelo: MODELO,
})));

const ficha = await receitas.findOne();
console.log("como binário:", ficha.vetor.length(), "bytes");

await cliente.db().collection("lista").insertOne({ v: vetores[0] });
const [l] = await cliente.db().collection("lista").aggregate([{ $project: { _id: 0, bytes: { $bsonSize: { v: "$v" } } } }]).toArray();
console.log("como lista:  ", l.bytes, "bytes");
await cliente.close();
```

```bash
node guardar.mjs
```

```text saída
como binário: 1538 bytes
como lista:   4895 bytes
```

Uma lista comum guarda cada número com 8 bytes, mais a posição. O **binário** de `float32` usa 4. A busca aceita os dois.

## O que vai no vetor

```ramos
Que texto transformar em vetor?
Produto -> Nome, categoria e descrição, em um texto só
Artigo longo -> Um vetor por trecho de alguns parágrafos
Preço, data, código -> Nada. Isso é filtro, e não sentido
```

## Manter em dia

Se alguém editar a receita, o vetor antigo **mente**. Duas saídas: refazer na mesma gravação, ou deixar um [change stream](/conceitos/change-streams) refazer logo depois.

No Atlas, há a opção de o próprio banco calcular os vetores (*automated embedding*), ainda em prévia em dezembro de 2026.

> [!nao] Misturar modelos
>
> Cada modelo tem o **seu mapa**. Um vetor de um não se compara com o de outro, nem que tenham o mesmo tamanho. Por isso a ficha guarda o campo `modelo`: ao trocar, você sabe o que falta refazer.

> [!atencao] Não traga o vetor à toa
>
> São mais de 1 KB por ficha que a tela não usa. Tire com a projeção: `{ vetor: 0 }`.
