> [!definicao]
>
> Um **embedding** é um texto transformado numa **lista de números**, feita por um modelo. Textos com sentido parecido recebem números parecidos. O **Vectorize** guarda essas listas e responde: "quais são as mais próximas desta?". É assim que "meu pacote sumiu" encontra o artigo "rastrear uma encomenda".

> [!analogia] O mapa do supermercado
>
> Leite, queijo e iogurte ficam no mesmo corredor. Ninguém os pôs ali pela **letra inicial**, e sim pelo uso. Procurando manteiga, você vai ao corredor certo sem saber a prateleira. O embedding é o endereço do produto no mapa: corredor, altura, posição.

```animacao
mapa-do-supermercado-cloudflare
```

## A ideia, com três números

Um modelo de verdade usa centenas de números, e ninguém sabe dizer o que cada um significa. Aqui, inventei três: quanto o texto fala de **entrega**, de **dinheiro** e de **receita**:

```js mapa.mjs
const artigos = {
  "Rastrear uma encomenda":   [0.9, 0.1, 0.0],
  "Pedir reembolso":          [0.3, 0.9, 0.0],
  "Bolo de caneca":           [0.0, 0.1, 0.9],
};
const pergunta = { texto: "meu pacote sumiu", vetor: [0.8, 0.2, 0.0] };

const tamanho = (v) => Math.hypot(...v);
const cosseno = (a, b) => a.reduce((s, x, i) => s + x * b[i], 0) / (tamanho(a) * tamanho(b));

console.log("pergunta:", pergunta.texto);
Object.entries(artigos)
  .map(([nome, v]) => [cosseno(pergunta.vetor, v), nome])
  .sort((a, b) => b[0] - a[0])
  .forEach(([nota, nome]) => console.log(nota.toFixed(2), nome));
```

```text do mais perto ao mais longe
pergunta: meu pacote sumiu
0.99 Rastrear uma encomenda
0.54 Pedir reembolso
0.03 Bolo de caneca
```

Nenhuma palavra da pergunta aparece no artigo vencedor. A conta usada se chama **cosseno**: 1 é a mesma direção, e 0 é nada a ver.

## Criar o índice

O número de posições tem de ser igual ao que o modelo produz. O `bge-m3`, que entende português, devolve **1.024**:

```bash
npx wrangler vectorize create ajuda --dimensions=1024 --metric=cosine
```

Isso **não muda depois**. Trocou de modelo? Índice novo, e tudo calculado de novo.

## Guardar e procurar

O trecho segue a documentação. O Vectorize não tem versão local: o `wrangler dev` usa o da sua conta.

```js trecho
const MODELO = "@cf/baai/bge-m3";

async function guardar(env, { id, titulo, texto, idioma }) {
  const { data } = await env.AI.run(MODELO, { text: [`${titulo}\n${texto}`] });
  await env.AJUDA.upsert([{ id, values: data[0], metadata: { idioma } }]);
  await env.BANCO.prepare("INSERT OR REPLACE INTO artigos VALUES (?, ?, ?)").bind(id, titulo, texto).run();
}

async function procurar(env, pergunta) {
  const { data } = await env.AI.run(MODELO, { text: [pergunta] });
  const { matches } = await env.AJUDA.query(data[0], { topK: 5, filter: { idioma: "pt" } });
  return matches.filter((m) => m.score > 0.5);                // os números dos artigos, do mais perto ao mais longe
}
```

O texto completo fica no [D1](/conceitos/d1-sql-na-borda). O Vectorize devolve o `id`, e você busca o resto.

## Três cuidados

| Cuidado | Por quê |
| --- | --- |
| Corte textos longos em partes | Um capítulo inteiro vira uma média sem gosto de nada |
| Defina uma nota mínima | Ele **sempre** devolve alguma coisa, mesmo que nada sirva |
| Crie o índice de `metadata` antes de inserir | O filtro só vale para o que entrou depois |

A gravação leva alguns segundos para aparecer na busca.

## Preço e limites

De **dezembro de 2026**. Conta-se a quantidade de **números**, e não de textos:

| | Grátis | Pago |
| --- | --- | --- |
| Números guardados | 5 milhões | 10 milhões, depois US$ 0,05 por 100 milhões |
| Números consultados por mês | 30 milhões | 50 milhões, depois US$ 0,01 por milhão |

Com 1.024 por texto, a cota grátis guarda perto de **4.880 trechos**. O máximo é de 1.536 posições por vetor e 20 milhões de vetores por índice.

```ramos
Que busca eu preciso?
Pense no que a pessoa digita
Número do pedido, código, nome exato -> busca comum, no banco
"Aquele negócio de devolver" -> embeddings
Os dois -> busca híbrida
Quero tudo pronto, com arquivos e site -> AI Search
```

> [!nao] Também serve para recomendar
>
> "Quem leu isto pode gostar de" é a mesma conta: pegue o vetor do artigo atual e peça os vizinhos. Há até uma função para isso, `queryById`.

> [!atencao] Guarde o nome do modelo junto
>
> Vetores de dois modelos não se comparam: são dois mapas de cidades diferentes. Anote o modelo e a versão no `metadata`. No dia da troca, você saberá o que falta recalcular.
