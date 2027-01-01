> [!definicao]
>
> A **busca em profundidade** (*depth-first search*, DFS) segue **um caminho até o fim**. Quando não há mais para onde ir, volta ao último ponto com uma opção não explorada e segue por ela.

> [!analogia] Explorar a caverna com um novelo
>
> Na caverna, você entra em um túnel e vai **até o fundo**, soltando o fio do novelo. Beco? Volta pelo fio até a última bifurcação e tenta **o outro lado**. Assim a caverna inteira é explorada, sem se perder. Mas se alguém perguntar "qual a saída mais próxima?", você pode ter passado por ela só no final.

```animacao
caverna-com-novelo-js
```

## Com recursão

```js metro.js
export const metro = new Map([
  ['Centro', ['Praia', 'Mercado']],
  ['Praia', ['Centro', 'Farol']],
  ['Mercado', ['Centro', 'Escola', 'Farol']],
  ['Escola', ['Mercado', 'Serra']],
  ['Farol', ['Praia', 'Mercado', 'Serra']],
  ['Serra', ['Escola', 'Farol']],
])
```

```js recursiva.js
import { metro } from './metro.js'

function explorar(grafo, ponto, vistos = new Set(), nivel = 0) {
  vistos.add(ponto)
  console.log('  '.repeat(nivel) + ponto)
  for (const v of grafo.get(ponto)) {
    if (!vistos.has(v)) explorar(grafo, v, vistos, nivel + 1)
  }
  return vistos
}

explorar(metro, 'Centro')
```

```text saída
Centro
  Praia
    Farol
      Mercado
        Escola
          Serra
```

Cada recuo é um passo mais fundo. Repare: o `Mercado` é vizinho do Centro, e mesmo assim foi encontrado **a três passos**, vindo do Farol. A [busca em largura](/conceitos/busca-em-largura) o acharia de primeira.

## Com uma pilha

```js pilha.js
import { metro } from './metro.js'

function explorar(grafo, inicio) {
  const vistos = new Set()
  const pilha = [inicio]
  while (pilha.length) {
    const ponto = pilha.pop()
    if (vistos.has(ponto)) continue
    vistos.add(ponto)
    pilha.push(...grafo.get(ponto).toReversed())
  }
  return [...vistos]
}

console.log(explorar(metro, 'Centro').join(' → '))
```

O resultado:

```text saída
Centro → Praia → Farol → Mercado → Escola → Serra
```

Não estoura, por mais fundo que seja o grafo. O `toReversed` só serve para visitar na mesma ordem da versão recursiva.

Troque a pilha por uma fila, e isto vira uma busca em largura. Os dois algoritmos diferem em **quem sai primeiro**.

## Contar ilhas

Quantos grupos de `#` há neste mapa? Ache um, **afunde a ilha inteira** e continue:

```js ilhas.js
function contarIlhas(desenho) {
  const mapa = desenho.map((l) => [...l])
  const afundar = (l, c) => {
    if (mapa[l]?.[c] !== '#') return
    mapa[l][c] = '.'
    afundar(l + 1, c)
    afundar(l - 1, c)
    afundar(l, c + 1)
    afundar(l, c - 1)
  }
  let ilhas = 0
  for (let l = 0; l < mapa.length; l++) {
    for (let c = 0; c < mapa[l].length; c++) {
      if (mapa[l][c] !== '#') continue
      ilhas++
      afundar(l, c)
    }
  }
  return ilhas
}

console.log(contarIlhas(['##..#', '#...#', '..#..', '....#']))
```

O resultado:

```text saída
4
```

O balde de tinta dos programas de desenho faz isso: pinta a partir do clique enquanto a cor for a mesma.

## Achar um ciclo

Em um grafo **dirigido**, há um ciclo se, descendo, você encontra alguém que **ainda está no caminho atual**:

```js ciclo.js
function temCiclo(grafo) {
  const estado = new Map()
  const visitar = (p) => {
    if (estado.get(p) === 'no caminho') return true
    if (estado.get(p) === 'pronto') return false
    estado.set(p, 'no caminho')
    const achou = (grafo[p] ?? []).some(visitar)
    estado.set(p, 'pronto')
    return achou
  }
  return Object.keys(grafo).some(visitar)
}

console.log(temCiclo({ a: ['b', 'c'], b: ['c'], c: [] }))
console.log(temCiclo({ a: ['b'], b: ['c'], c: ['a'] }))
```

O resultado:

```text saída
false
true
```

São precisos **dois** estados. Passar duas vezes por `c`, no primeiro grafo, não é ciclo: são dois caminhos que chegam ao mesmo lugar.

| | Largura (BFS) | Profundidade (DFS) |
| --- | --- | --- |
| Usa | Fila | Pilha ou recursão |
| Menor caminho em passos | Sim | Não |
| Memória | A onda mais larga | O caminho mais fundo |
| Boa para | Distâncias, o mais próximo | Grupos, ciclos, [ordem de tarefas](/conceitos/ordenacao-topologica-em-javascript), labirintos |
| Tempo | O(V + E) | O(V + E) |

> [!atencao] Sem o Set, não termina
>
> Em uma árvore, a busca funciona sem marcar ninguém. Leve o mesmo código para um grafo com uma volta, e ele gira até estourar a pilha. Marque **ao entrar** no ponto, antes de olhar os vizinhos.
