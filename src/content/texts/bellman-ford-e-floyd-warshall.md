> [!definicao]
>
> O **Bellman-Ford** acha os menores caminhos a partir de um ponto, **mesmo com pesos negativos**. O **Floyd-Warshall** acha a menor distância entre **todos os pares** de pontos, de uma vez.

> [!analogia] O boato e a tabela da rodoviária
>
> No **Bellman-Ford**, o preço se espalha como um boato. A cada rodada, todos contam aos vizinhos "até mim custa tanto", e cada um fica com a melhor notícia. Depois de rodadas suficientes, ninguém tem novidade. O **Floyd-Warshall** é a tabela da rodoviária, de todas as cidades para todas. Um funcionário pergunta: "e se pudéssemos **parar em Recife**, algum preço melhora?". Depois repete com Natal, com Olinda.

```animacao
boato-dos-precos-js
```

## Bellman-Ford

```js bellman.js
function bellmanFord(pontos, arestas, inicio) {
  const custo = Object.fromEntries(pontos.map((p) => [p, Infinity]))
  custo[inicio] = 0
  const melhorar = () => {
    let mudou = false
    for (const [de, para, peso] of arestas) {
      if (custo[de] + peso < custo[para]) {
        custo[para] = custo[de] + peso
        mudou = true
      }
    }
    return mudou
  }

  for (let rodada = 1; rodada < pontos.length; rodada++) {
    const mudou = melhorar()
    console.log(`rodada ${rodada}:`, Object.values(custo).join(' '))
    if (!mudou) break
  }
  if (melhorar()) throw new Error('há um ciclo negativo')
  return custo
}

const pontos = ['A', 'B', 'C', 'D']
console.log(bellmanFord(pontos, [['C', 'D', 2], ['B', 'C', -3], ['A', 'B', 4], ['A', 'C', 2]], 'A'))

try {
  bellmanFord(pontos, [['A', 'B', 1], ['B', 'C', -3], ['C', 'A', 1]], 'A')
} catch (erro) {
  console.log(erro.message)
}
```

O resultado:

```text saída
rodada 1: 0 4 2 Infinity
rodada 2: 0 4 1 4
rodada 3: 0 4 1 3
{ A: 0, B: 4, C: 1, D: 3 }
rodada 1: -1 1 -2 Infinity
rodada 2: -2 0 -3 Infinity
rodada 3: -3 -1 -4 Infinity
há um ciclo negativo
```

De A para C, direto custa 2. Passando por B, custa 4 − 3 = **1**. O Dijkstra fecharia o C com 2 e nunca voltaria atrás.

Por que no máximo `V − 1` rodadas? Um caminho sem repetir pontos tem no máximo `V − 1` ligações, e cada rodada acerta pelo menos mais uma.

## O ciclo negativo

Na segunda chamada, dar a volta A, B, C, A custa 1 − 3 + 1 = **−1**. Cada volta fica mais barata, para sempre: não existe "menor caminho". Se uma rodada a mais **ainda melhora** algo, é sinal disso.

Serve para encontrar oportunidades estranhas, como trocar reais por dólares, por euros e de volta por reais, e terminar com mais do que tinha.

## Floyd-Warshall

```js floyd.js
const X = Infinity
const cidades = ['Recife', 'Olinda', 'Natal', 'Caruaru']
const d = [
  [0, 1, 9, 3],
  [1, 0, X, X],
  [9, X, 0, 4],
  [3, X, 4, 0],
]

for (let meio = 0; meio < 4; meio++) {
  for (let de = 0; de < 4; de++) {
    for (let para = 0; para < 4; para++) {
      const passando = d[de][meio] + d[meio][para]
      if (passando < d[de][para]) {
        console.log(`${cidades[de]} → ${cidades[para]}: ${d[de][para]} vira ${passando}, por ${cidades[meio]}`)
        d[de][para] = passando
      }
    }
  }
}
console.table(Object.fromEntries(d.map((l, i) => [cidades[i], Object.fromEntries(l.map((v, j) => [cidades[j], v]))])))
```

O resultado:

```text saída
Olinda → Natal: Infinity vira 10, por Recife
Olinda → Caruaru: Infinity vira 4, por Recife
Natal → Olinda: Infinity vira 10, por Recife
Caruaru → Olinda: Infinity vira 4, por Recife
Recife → Natal: 9 vira 7, por Caruaru
Olinda → Natal: 10 vira 8, por Caruaru
Natal → Recife: 9 vira 7, por Caruaru
Natal → Olinda: 10 vira 8, por Caruaru
┌─────────┬────────┬────────┬───────┬─────────┐
│ (index) │ Recife │ Olinda │ Natal │ Caruaru │
├─────────┼────────┼────────┼───────┼─────────┤
│ Recife  │ 0      │ 1      │ 7     │ 3       │
│ Olinda  │ 1      │ 0      │ 8     │ 4       │
│ Natal   │ 7      │ 8      │ 0     │ 4       │
│ Caruaru │ 3      │ 4      │ 4     │ 0       │
└─────────┴────────┴────────┴───────┴─────────┘
```

O coração são três laços e uma comparação: "vale a pena **parar no meio**?". O laço do `meio` precisa ser o **de fora**. Com a ordem trocada, o resultado sai errado em alguns casos.

Veja Olinda e Natal: sem ligação no início, 10 por Recife e, depois, **8**, quando Caruaru entrou na conversa. É [programação dinâmica](/conceitos/programacao-dinamica): cada resposta se apoia nas anteriores. Os números são inventados.

| | Dijkstra | Bellman-Ford | Floyd-Warshall |
| --- | --- | --- | --- |
| Responde | De um para todos | De um para todos | De todos para todos |
| Peso negativo | Não | Sim | Sim |
| Acha ciclo negativo | Não | Sim | Sim: a diagonal fica negativa |
| Tempo | O((V + E) log V) | O(V × E) | O(V³) |
| Cabe em | Milhões de pontos | Milhares | Centenas |

> [!atencao] V³ cresce depressa
>
> Com 100 pontos, o Floyd-Warshall faz um milhão de passos. Com 10.000, um **trilhão**. Se você só precisa de alguns pares em um mapa grande, rode o Dijkstra a partir de cada um deles.
