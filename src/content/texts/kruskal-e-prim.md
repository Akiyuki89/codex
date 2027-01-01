> [!definicao]
>
> Uma **árvore geradora mínima** liga **todos os pontos** de um grafo com a **menor soma** de pesos, sem nenhuma volta. Os algoritmos de **Kruskal** e de **Prim** a encontram, os dois de forma [gulosa](/conceitos/algoritmos-gulosos).

> [!analogia] Levar luz às barracas da feira
>
> A feira tem cinco barracas, e é preciso **ligar todas** na energia com o mínimo de fio. Não precisa haver fio direto entre cada par: a luz passa de uma para a outra. O **Kruskal** olha a lista de todos os fios possíveis e vai comprando **os mais curtos**, menos os que ligam quem já está ligado. O **Prim** começa em uma barraca e vai puxando sempre o fio mais curto **para alguma ainda apagada**.

```animacao
luz-nas-barracas-js
```

## Kruskal

```js fios.js
export const fios = [
  ['Uva', 'Coco', 4],
  ['Uva', 'Menta', 1],
  ['Coco', 'Menta', 2],
  ['Coco', 'Figo', 5],
  ['Menta', 'Figo', 8],
  ['Figo', 'Nata', 3],
]
```

```js kruskal.js
import { fios } from './fios.js'

function kruskal(fios) {
  const lider = {}
  const achar = (x) => ((lider[x] ??= x) === x ? x : (lider[x] = achar(lider[x])))

  let total = 0
  for (const [a, b, metros] of fios.toSorted((x, y) => x[2] - y[2])) {
    const jaLigadas = achar(a) === achar(b)
    console.log(`${metros} m ${a}-${b}:`, jaLigadas ? 'pula, já têm luz em comum' : 'compra')
    if (jaLigadas) continue
    lider[achar(a)] = achar(b)
    total += metros
  }
  return total
}

console.log('total:', kruskal(fios), 'metros')
```

```text saída
1 m Uva-Menta: compra
2 m Coco-Menta: compra
3 m Figo-Nata: compra
4 m Uva-Coco: pula, já têm luz em comum
5 m Coco-Figo: compra
8 m Menta-Figo: pula, já têm luz em comum
total: 11 metros
```

Cinco barracas, **quatro** fios. O fio Uva-Coco era curto e foi pulado: as duas já estavam ligadas **por meio da Menta**, e ele só fecharia uma volta.

Quem responde "já estão ligadas?" é um [Union-Find](/conceitos/union-find) em miniatura.

## Prim

```js prim.js
import { fios } from './fios.js'

function prim(fios, inicio) {
  const acesas = new Set([inicio])
  const todas = new Set(fios.flatMap(([a, b]) => [a, b]))
  let total = 0
  while (acesas.size < todas.size) {
    const [a, b, metros] = fios
      .filter(([a, b]) => acesas.has(a) !== acesas.has(b))
      .reduce((x, y) => (y[2] < x[2] ? y : x))
    const nova = acesas.has(a) ? b : a
    acesas.add(nova)
    total += metros
    console.log(`acende ${nova} com ${metros} m`)
  }
  return total
}

console.log('total pelo Prim:', prim(fios, 'Nata'))
```

O resultado:

```text saída
acende Figo com 3 m
acende Coco com 5 m
acende Menta com 2 m
acende Uva com 1 m
total pelo Prim: 11
```

Partindo da Nata, a ordem é outra e o **total é igual**. A condição `has(a) !== has(b)` escolhe só os fios com **uma ponta acesa e outra apagada**.

Este Prim olha todos os fios a cada passo. Com uma [fila de prioridade](/conceitos/o-que-e-uma-fila-de-prioridade), ele fica O(E log V).

## Por que a escolha gulosa dá certo

Separe as barracas em dois grupos quaisquer. Algum fio **precisa** atravessar de um para o outro. Usar o mais barato dos que atravessam nunca atrapalha: se a solução usasse outro, trocar por ele só melhoraria.

| | Kruskal | Prim |
| --- | --- | --- |
| Cresce | Em pedaços soltos, que se juntam | Uma mancha só |
| Precisa de | Ordenar os fios e Union-Find | Fila de prioridade |
| Tempo | O(E log E) | O(E log V) |
| Melhor com | Poucos fios | Muitos fios |

## Não é o mesmo que menor caminho

| | Árvore geradora mínima | [Dijkstra](/conceitos/dijkstra-em-javascript) |
| --- | --- | --- |
| Pergunta | Como ligar **todos** gastando pouco? | Como ir **daqui até lá** gastando pouco? |
| Entre dois pontos, o caminho é o mais curto? | Nem sempre | Sim |

Usos: redes elétricas, de água e de fibra, e agrupar dados parecidos. Neste último, corta-se a árvore nas ligações mais longas, e cada pedaço é um grupo.

> [!atencao] Confira se o grafo é conexo
>
> Se uma barraca não tem fio possível para nenhuma outra, não há como ligar todas. O Kruskal termina com menos de `V − 1` fios, **sem avisar**. O nosso Prim quebra no `reduce` de lista vazia. Conte as ligações no fim.
