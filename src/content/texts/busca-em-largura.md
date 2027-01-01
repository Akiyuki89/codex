> [!definicao]
>
> A **busca em largura** (*breadth-first search*, BFS) percorre um grafo **em ondas**. Primeiro, todos os que estão a um passo. Depois, todos os que estão a dois. Por isso ela acha o caminho com **menos passos**.

> [!analogia] A pedra no lago
>
> Você joga uma pedra no lago, e a onda se abre em **círculos**. Ela toca tudo o que está a um metro, depois tudo o que está a dois. Se há uma folha boiando, a onda a alcança pelo caminho **mais curto**: qualquer outro chegaria depois. A busca em largura é essa onda, andando de ponto em ponto.

```animacao
pedra-no-lago-js
```

## Ver as ondas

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

```js ondas.js
import { metro } from './metro.js'

function distancias(grafo, inicio) {
  const passos = new Map([[inicio, 0]])
  const fila = [inicio]
  while (fila.length) {
    const atual = fila.shift()
    const novos = grafo.get(atual).filter((v) => !passos.has(v))
    for (const v of novos) {
      passos.set(v, passos.get(atual) + 1)
      fila.push(v)
    }
    console.log(atual.padEnd(8), 'fila:', fila.join(', ') || '-')
  }
  return passos
}

console.log(distancias(metro, 'Centro'))
```

```text saída
Centro   fila: Praia, Mercado
Praia    fila: Mercado, Farol
Mercado  fila: Farol, Escola
Farol    fila: Escola, Serra
Escola   fila: Serra
Serra    fila: -
Map(6) {
  'Centro' => 0,
  'Praia' => 1,
  'Mercado' => 1,
  'Farol' => 2,
  'Escola' => 2,
  'Serra' => 3
}
```

Quem entra na [fila](/conceitos/o-que-e-uma-fila) primeiro sai primeiro. Como os próximos entram antes dos distantes, a ordem fica certa sozinha.

`passos` faz dois trabalhos: guarda a distância e serve de **marca** de quem já foi visto.

## Achar o caminho

Anote **de onde** se chegou a cada ponto. No fim, siga as anotações de trás para frente:

```js caminho.js
import { metro } from './metro.js'

function caminho(grafo, inicio, fim) {
  const veioDe = new Map([[inicio, null]])
  const fila = [inicio]
  for (const atual of fila) {
    if (atual === fim) break
    for (const v of grafo.get(atual)) {
      if (veioDe.has(v)) continue
      veioDe.set(v, atual)
      fila.push(v)
    }
  }
  if (!veioDe.has(fim)) return null
  const rota = []
  for (let p = fim; p; p = veioDe.get(p)) rota.unshift(p)
  return rota
}

console.log('rota:', caminho(metro, 'Centro', 'Serra').join(' → '))
```

O resultado:

```text saída
rota: Centro → Praia → Farol → Serra
```

Um detalhe de JavaScript: o `for...of` enxerga o que é acrescentado à lista **durante** o laço. Ele faz o papel da fila, sem o `shift`, que é lento em listas grandes.

## Em um labirinto

```js labirinto.js
const mapa = ['S.#...', '..#.#.', '#...#E']

function passosAteSaida(mapa) {
  const passos = new Map([['0,0', 0]])
  const fila = [[0, 0]]
  for (const [l, c] of fila) {
    const agora = passos.get(`${l},${c}`)
    if (mapa[l][c] === 'E') return agora
    for (const [nl, nc] of [[l - 1, c], [l + 1, c], [l, c - 1], [l, c + 1]]) {
      const casa = mapa[nl]?.[nc]
      const chave = `${nl},${nc}`
      if (!casa || casa === '#' || passos.has(chave)) continue
      passos.set(chave, agora + 1)
      fila.push([nl, nc])
    }
  }
  return null
}

console.log('menor saída:', passosAteSaida(mapa), 'passos')
```

O resultado:

```text saída
menor saída: 11 passos
```

A chave do `Map` é um **texto**, `'0,1'`. Com a lista `[0, 1]` não funcionaria: duas listas escritas separadas nunca são iguais.

| | |
| --- | --- |
| Tempo | O(V + E): cada ponto e cada ligação uma vez |
| Memória | O(V): a marca de todos, e a onda mais larga |
| Garante | O menor número de **passos** |

Usos: graus de amizade em redes sociais, o menor número de jogadas em um quebra-cabeça, rastrear links de um site a partir da página inicial.

> [!atencao] Marque ao entrar na fila, e não ao sair
>
> Se você marcar só quando o ponto é **visitado**, ele pode ser posto na fila várias vezes, por vizinhos diferentes. O resultado continua certo, e a fila explode de tamanho em grafos grandes.
