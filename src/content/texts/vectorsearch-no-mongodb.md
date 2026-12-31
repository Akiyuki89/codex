> [!definicao]
>
> O **`$vectorSearch`** recebe o vetor da pergunta e devolve as fichas com os vetores **mais próximos**. É a busca pelo **sentido**: não precisa haver nenhuma palavra igual.

> [!analogia] Vendedor de livros antigo
>
> Você diz "quero algo para **chorar em um dia de chuva**". Nenhum livro tem isso na capa. Ele pensa no clima do pedido e traz três romances tristes. Ele procurou pelo **sentido**.

```animacao
livro-para-dia-de-chuva-mongodb
```

A coleção `ajuda` tem cinco artigos: trocar a senha, prazo de entrega, devolução, pagamento e atendimento.

## A busca

```js buscar.mjs
import { MongoClient } from "mongodb";
import { vetorizar } from "./vetores.mjs";

const cliente = new MongoClient(process.env.MONGODB_URI);
const ajuda = cliente.db().collection("ajuda");

export async function buscar(pergunta, limite = 2) {
  const [queryVector] = await vetorizar([pergunta]);
  return ajuda.aggregate([
    { $vectorSearch: { index: "vetores", path: "vetor", queryVector, numCandidates: 50, limit: limite } },
    { $project: { _id: 0, titulo: 1, nota: { $round: [{ $meta: "vectorSearchScore" }, 2] } } },
  ]).toArray();
}

for (const p of ["esqueci meu login", "meu celular chegou quebrado", "qual a capital da França"]) {
  console.log(p, "->", await buscar(p));
}
await cliente.close();
```

```bash
node buscar.mjs
```

```text saída
esqueci meu login -> [
  { titulo: 'Como trocar a senha da conta', nota: 0.72 },
  { titulo: 'Prazo para receber o pedido em casa', nota: 0.62 }
]
meu celular chegou quebrado -> [
  { titulo: 'Devolver um produto com defeito', nota: 0.67 },
  { titulo: 'Prazo para receber o pedido em casa', nota: 0.58 }
]
qual a capital da França -> [
  { titulo: 'Prazo para receber o pedido em casa', nota: 0.65 },
  { titulo: 'Falar com um atendente', nota: 0.61 }
]
```

Nenhuma das duas primeiras perguntas repete as palavras do título. E repare na terceira: **sempre vem algo**. O banco devolve o menos distante, ainda que não tenha nada a ver.

## Cortar o que não serve

Olhe a nota e jogue fora as baixas:

```js trecho
{ $set: { nota: { $meta: "vectorSearchScore" } } },
{ $match: { nota: { $gte: 0.7 } } }
```

O corte certo depende do **modelo**. Pegue 30 perguntas de verdade, veja as notas das boas e das ruins e escolha um número entre elas. Com `cosine`, a nota vai de 0 a 1, e 0,5 já quer dizer "nada a ver".

## Candidatos

A rede de vizinhos não olha todos. O `numCandidates` diz quantos examinar:

| `numCandidates` | Efeito |
| --- | --- |
| Igual ao `limit` | Rápido, e pode errar |
| 10 a 20 vezes o `limit` | Um bom começo |
| Até 10.000 | Quase perfeito, e mais lento |

Com `exact: true`, ele mede **todos**. Serve para poucos vetores, ou para conferir quantos acertos o modo rápido perde.

```ramos
Palavra ou sentido?
"meu pedido não chegou" -> Sentido
Código do produto, nome próprio -> Palavra
Uma barra de busca de loja -> As duas juntas: busca híbrida
```

> [!nao] Pergunta com um modelo, fichas com outro
>
> Não dá erro se os tamanhos forem iguais. Só vêm respostas sem sentido. Pergunta e fichas usam **o mesmo** modelo, sempre.

> [!atencao] É a primeira etapa
>
> O `$vectorSearch` vem no começo do pipeline. Depois dele valem todas as etapas: `$lookup`, `$project`, `$match`.
