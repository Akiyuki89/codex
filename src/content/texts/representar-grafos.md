> [!definicao]
>
> O mesmo grafo pode ser guardado de maneiras diferentes. A **lista de adjacência** anota, para cada ponto, quem são os vizinhos. A **matriz de adjacência** é uma tabela com todos nas linhas e todos nas colunas. A **lista de arestas** é só uma lista de pares.

> [!analogia] Quem conhece quem na festa
>
> Você quer registrar quem se conhece. Dá para entregar a **cada pessoa um papel** com o nome dos amigos dela: é a lista de adjacência. Dá para fazer uma **tabela gigante**, todos contra todos, com um X em cada par que se conhece: é a matriz. Com mil convidados, a tabela tem um milhão de quadrinhos, e quase todos **vazios**.

```animacao
quem-conhece-quem-js
```

## As três, para o mesmo grafo

```js tres.js
const arestas = [
  ['Ana', 'Rui', 5],
  ['Ana', 'Eva', 2],
  ['Eva', 'Rui', 1],
  ['Rui', 'Léo', 4],
]

const lista = new Map()
const ligar = (a, b, peso) => {
  if (!lista.has(a)) lista.set(a, new Map())
  if (!lista.has(b)) lista.set(b, new Map())
  lista.get(a).set(b, peso)
  lista.get(b).set(a, peso)
}
for (const [a, b, p] of arestas) ligar(a, b, p)
console.log(lista)

const nomes = [...lista.keys()]
const matriz = nomes.map((a) => nomes.map((b) => lista.get(a).get(b) ?? 0))
console.log('      ' + nomes.join('  '))
matriz.forEach((l, i) => console.log(nomes[i].padEnd(6), l.join('    ')))
```

O resultado:

```text saída
Map(4) {
  'Ana' => Map(2) { 'Rui' => 5, 'Eva' => 2 },
  'Rui' => Map(3) { 'Ana' => 5, 'Eva' => 1, 'Léo' => 4 },
  'Eva' => Map(2) { 'Ana' => 2, 'Rui' => 1 },
  'Léo' => Map(1) { 'Rui' => 4 }
}
      Ana  Rui  Eva  Léo
Ana    0    5    2    0
Rui    5    0    1    4
Eva    2    1    0    0
Léo    0    4    0    0
```

Na matriz, `0` quer dizer "sem ligação". Ela é **simétrica**: o que está acima da diagonal se repete embaixo, porque a ligação vale nos dois sentidos. Em um grafo dirigido, não seria.

## Qual responde o quê

Com `V` pontos e `E` ligações:

| Pergunta | Lista de adjacência | Matriz | Lista de arestas |
| --- | --- | --- | --- |
| A e B são vizinhos? | O(1), com `Map` ou `Set` dentro | O(1) | O(E) |
| Quais os vizinhos de A? | Só os dele | O(V), a linha toda | O(E) |
| Memória | O(V + E) | O(V²) | O(E) |
| Acrescentar ligação | O(1) | O(1) | O(1) |
| Percorrer o grafo inteiro | O(V + E) | O(V²) | Não serve |

## Os tamanhos

```js memoria.js
const pessoas = 1_000_000
const amigosPorPessoa = 200

const naLista = pessoas * amigosPorPessoa
const naMatriz = pessoas ** 2
console.log('lista: ', naLista.toLocaleString('pt-BR'), 'anotações')
console.log('matriz:', naMatriz.toLocaleString('pt-BR'), 'quadrinhos')
console.log('preenchidos:', ((naLista / naMatriz) * 100).toFixed(2) + '%')
```

O resultado:

```text saída
lista:  200.000.000 anotações
matriz: 1.000.000.000.000 quadrinhos
preenchidos: 0.02%
```

Redes de verdade são **esparsas**: cada ponto se liga a poucos. Por isso a lista é a escolha padrão.

```ramos
Como guardar?
Na dúvida -> lista de adjacência
Poucos pontos, quase todos ligados entre si -> matriz
Tabuleiro ou mapa em quadrados -> a própria grade, calculando os vizinhos
Vou ordenar as ligações por peso -> lista de arestas
```

## O grafo que não se guarda

Em um labirinto ou tabuleiro, ninguém escreve as ligações. Os vizinhos de uma casa se **calculam**:

```js grade.js
const mapa = ['..#', '.#.', '...']
const vizinhos = (l, c) =>
  [[-1, 0], [1, 0], [0, -1], [0, 1]]
    .map(([dl, dc]) => [l + dl, c + dc])
    .filter(([l, c]) => mapa[l]?.[c] === '.')

console.log(vizinhos(0, 0), vizinhos(2, 1))
```

O resultado:

```text saída
[ [ 1, 0 ], [ 0, 1 ] ] [ [ 2, 0 ], [ 2, 2 ] ]
```

Todos os algoritmos seguintes só precisam de uma função que responda "quem são os vizinhos de X?". De onde vem a resposta, não importa a eles.

> [!atencao] Zero como "sem ligação"
>
> Em uma matriz com pesos, uma ligação de custo **zero** se confunde com "não há ligação". Use `Infinity` para a ausência: as contas de menor caminho funcionam direto, sem um `if` a mais.
