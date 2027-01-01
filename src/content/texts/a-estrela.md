> [!definicao]
>
> O **A\*** (lê-se "A estrela") acha o menor caminho até **um** destino. Como o [Dijkstra](/conceitos/dijkstra-em-javascript), ele expande o lugar mais promissor. A diferença: soma ao custo já andado um **palpite** de quanto falta, chamado **heurística**.

> [!analogia] Andar com uma bússola
>
> Sem bússola, você procura a praia explorando **todas** as direções por igual, em círculos. Com uma bússola que aponta para o mar, você tenta primeiro as ruas que **vão naquela direção**. Se der em um muro, desvia. A bússola não conhece os muros: ela só dá um **palpite**. E um palpite honesto já evita andar metade da cidade para o lado errado.

```animacao
bussola-para-a-praia-js
```

## A conta

```text
f  =  g  +  h

g = quanto já andei até aqui        (certeza)
h = quanto acho que falta           (palpite)
f = quanto deve dar no total        (quem tem o menor f vai primeiro)
```

Em uma grade em que se anda para os quatro lados, o palpite é a conta de quarteirões: diferença de linhas mais diferença de colunas. Chama-se distância de **Manhattan**.

## O código

```js aestrela.js
const mapa = [
  '...........',
  '...........',
  '......#....',
  '..S...#..E.',
  '...........',
  '...........',
  '...........',
]
const achar = (letra) => mapa.flatMap((l, i) => (l.includes(letra) ? [[i, l.indexOf(letra)]] : []))[0]
const [inicio, fim] = [achar('S'), achar('E')]

function buscar(palpite) {
  const g = new Map([[inicio.join(), 0]])
  const veioDe = new Map()
  const abertos = [{ p: inicio, f: palpite(inicio) }]
  const fechados = new Set()

  while (abertos.length) {
    abertos.sort((a, b) => a.f - b.f)
    const { p } = abertos.shift()
    const chave = p.join()
    if (fechados.has(chave)) continue
    fechados.add(chave)
    if (chave === fim.join()) {
      const rota = new Set()
      for (let c = chave; c; c = veioDe.get(c)) rota.add(c)
      return { passos: g.get(chave), visitados: fechados, rota }
    }
    const [l, c] = p
    for (const v of [[l - 1, c], [l + 1, c], [l, c - 1], [l, c + 1]]) {
      const casa = mapa[v[0]]?.[v[1]]
      const novo = g.get(chave) + 1
      if (!casa || casa === '#' || novo >= (g.get(v.join()) ?? Infinity)) continue
      g.set(v.join(), novo)
      veioDe.set(v.join(), chave)
      abertos.push({ p: v, f: novo + palpite(v) })
    }
  }
}

const quarteiroes = ([l, c]) => Math.abs(l - fim[0]) + Math.abs(c - fim[1])
const semPalpite = buscar(() => 0)
const comPalpite = buscar(quarteiroes)

console.log('Dijkstra:', semPalpite.passos, 'passos,', semPalpite.visitados.size, 'casas visitadas')
console.log('A*:      ', comPalpite.passos, 'passos,', comPalpite.visitados.size, 'casas visitadas')
console.log(mapa.map((linha, l) => [...linha].map((x, c) => (x === '.' ? (comPalpite.rota.has(`${l},${c}`) ? 'o' : comPalpite.visitados.has(`${l},${c}`) ? '+' : '.') : x)).join(' ')).join('\n'))
```

O resultado:

```text saída
Dijkstra: 9 passos, 65 casas visitadas
A*:       9 passos, 20 casas visitadas
. . . . . . . . . . .
. . . . . . . . . . .
. . + + + + # . . . .
. + S o o o # o o E .
. . + + + o o o + + .
. . . . . . . . . . .
. . . . . . . . . . .
```

No desenho, `o` é o caminho, `+` foi visitado à toa, e `.` **nem foi olhado**. As duas versões acham um caminho do mesmo tamanho. A com palpite olhou menos casas.

A única diferença entre as chamadas é a função `palpite`. Com zero, o A* **é** o Dijkstra.

Para mapas grandes, troque o `sort` por um [heap](/conceitos/inserir-e-remover-do-heap).

## Que palpite usar

| Movimento | Palpite |
| --- | --- |
| Quatro lados, em grade | Diferença de linhas + diferença de colunas |
| Oito lados, diagonal custando o mesmo | A maior das duas diferenças |
| Estradas, em quilômetros | A linha reta até o destino |
| Estradas, em minutos | Linha reta ÷ maior velocidade permitida |

A regra: o palpite **não pode exagerar**. Dizer "faltam 5" quando faltam 8 está certo: é otimista. Dizer "faltam 10" faz o algoritmo descartar o melhor caminho, achando que é ruim.

```ramos
Qual busca?
Quero a distância para todos os lugares -> Dijkstra
Um destino só, e sei mais ou menos a direção -> A*
Passos iguais e mapa pequeno -> busca em largura
Não há como dar um palpite -> Dijkstra
```

> [!nao] Palpite exagerado de propósito
>
> Jogos às vezes multiplicam o palpite por 1,5. O caminho pode não ser o menor, e sai bem mais depressa. Para um monstro correndo atrás do jogador, ninguém percebe.

> [!atencao] Um beco grande engana a bússola
>
> Se o destino está atrás de um muro em forma de U, o A* entra no U até o fundo antes de dar a volta. Ele continua acertando a resposta. Só perde parte da vantagem.
