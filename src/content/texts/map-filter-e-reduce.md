> [!definicao]
>
> Os três percorrem a lista e recebem uma **função**, que é chamada para cada item. **`map`** troca cada item por outro. **`filter`** fica só com os que passam em um teste. **`reduce`** resume a lista inteira em um valor.

> [!analogia] A esteira da fábrica
>
> Na esteira, as bolas passam por três máquinas. A primeira põe **cobertura em cada uma**: entraram 5, saíram 5 (`map`). A segunda é o **controle de qualidade**: derruba as tortas (`filter`). A terceira junta todas em **um sundae só** (`reduce`).

```animacao
esteira-da-fabrica-js
```

## map: um para um

```js map.js
const precos = [5, 9, 12]

const comTaxa = precos.map((p) => p + 1)
console.log(comTaxa)

const etiquetas = precos.map((p, i) => `${i + 1}: R$ ${p}`)
console.log(etiquetas)
```

O resultado:

```text saída
[ 6, 10, 13 ]
[ '1: R$ 5', '2: R$ 9', '3: R$ 12' ]
```

Entram três, saem três. A função recebe também a posição, se você quiser.

## filter: passa ou não passa

```js filter.js
const sabores = [
  { nome: 'uva', estoque: 4 },
  { nome: 'coco', estoque: 0 },
  { nome: 'menta', estoque: 7 },
]

const disponiveis = sabores.filter((s) => s.estoque > 0)
console.log(disponiveis)
```

O resultado:

```text saída
[ { nome: 'uva', estoque: 4 }, { nome: 'menta', estoque: 7 } ]
```

A função responde sim ou não. Os itens que ficam são **os mesmos**, sem mudança.

## reduce: muitos viram um

```js reduce.js
const vendas = [10, 25, 5]

const total = vendas.reduce((soma, v) => {
  console.log(`tinha ${soma}, chegou ${v}`)
  return soma + v
}, 0)

console.log('total:', total)
```

O resultado:

```text saída
tinha 0, chegou 10
tinha 10, chegou 25
tinha 35, chegou 5
total: 40
```

Pense em uma **bola de neve**: `soma` é a bola até aqui, `v` é o próximo punhado. O que você devolve vira a bola da próxima volta. O `0` no fim é a bola antes de começar.

## Encadear

```js cadeia.js
const pedidos = [
  { cliente: 'Léo', valor: 20, pago: true },
  { cliente: 'Ana', valor: 15, pago: false },
  { cliente: 'Rui', valor: 30, pago: true },
]

const recebido = pedidos
  .filter((p) => p.pago)
  .map((p) => p.valor)
  .reduce((a, b) => a + b, 0)

console.log(recebido)
```

O resultado:

```text saída
50
```

Lê-se como uma frase: dos pagos, pegue o valor, some tudo.

| Quero | Uso | Sai |
| --- | --- | --- |
| Mudar cada um | `map` | Lista do mesmo tamanho |
| Ficar com alguns | `filter` | Lista menor ou igual |
| Um resultado só | `reduce` | Qualquer coisa |
| Só fazer algo, sem resultado | `forEach` ou `for...of` | Nada |

## Dois tropeços

```js tropecos.js
console.log([1, 2, 3].map((n) => { n * 2 }))
console.log(['1', '2', '3'].map(parseInt))
```

O resultado:

```text saída
[ undefined, undefined, undefined ]
[ 1, NaN, NaN ]
```

No primeiro, faltou o `return`: com chaves, ele é obrigatório. No segundo, `parseInt` recebeu **também a posição**, e a entendeu como base numérica. Escreva `.map((t) => parseInt(t, 10))`, ou `.map(Number)`.

> [!atencao] reduce sem valor inicial
>
> Com a lista vazia, `[].reduce((a, b) => a + b)` dá erro. Com `0` no fim, dá `0`. E se o seu `reduce` passa de três linhas, um `for...of` costuma ser mais claro.
