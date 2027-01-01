> [!definicao]
>
> Uma lista tem um **ciclo** quando algum nó aponta para outro que **já passou**. Quem a percorre anda em círculos para sempre. O algoritmo da **tartaruga e da lebre**, de Robert Floyd, descobre isso com duas variáveis.

> [!analogia] A pista de corrida
>
> A tartaruga e a lebre saem juntas por uma estrada, e a lebre corre **duas vezes mais rápido**. Se a estrada tem fim, a lebre chega e acabou. Se ela **dá a volta**, como uma pista oval, a lebre vai alcançar a tartaruga por trás, mais cedo ou mais tarde. Encontraram-se? Então é uma pista, e não uma estrada.

```animacao
tartaruga-e-lebre-js
```

## O código

```js ciclo.js
const no = (valor) => ({ valor, proximo: null })
const [a, b, c, d, e] = ['A', 'B', 'C', 'D', 'E'].map(no)
a.proximo = b
b.proximo = c
c.proximo = d
d.proximo = e

function temCiclo(primeiro) {
  let tartaruga = primeiro
  let lebre = primeiro
  while (lebre?.proximo) {
    tartaruga = tartaruga.proximo
    lebre = lebre.proximo.proximo
    console.log('  tartaruga', tartaruga.valor, '| lebre', lebre?.valor ?? 'fim')
    if (tartaruga === lebre) return true
  }
  return false
}

console.log('reta:', temCiclo(a))
e.proximo = c
console.log('com E → C:', temCiclo(a))
```

O resultado:

```text saída
  tartaruga B | lebre C
  tartaruga C | lebre E
reta: false
  tartaruga B | lebre C
  tartaruga C | lebre E
  tartaruga D | lebre D
com E → C: true
```

Na reta, a lebre chega ao fim. Com a volta, as duas se encontram.

Por que ela não pode **pular por cima** da tartaruga? Dentro do círculo, a cada passo a distância entre as duas diminui exatamente **um**. Passa por 3, 2, 1 e chega a zero.

## Onde a volta começa

Há um segundo truque. Depois do encontro, ponha uma delas de volta no **início** e ande as duas no passo da tartaruga. Elas se encontram na **entrada** do círculo:

```js entrada.js
const nos = ['A', 'B', 'C', 'D', 'E'].map((valor) => ({ valor }))
nos.forEach((n, i) => (n.proximo = nos[i + 1] ?? nos[2]))

function entradaDoCiclo(primeiro) {
  let lenta = primeiro
  let rapida = primeiro
  do {
    if (!rapida?.proximo) return null
    lenta = lenta.proximo
    rapida = rapida.proximo.proximo
  } while (lenta !== rapida)

  lenta = primeiro
  while (lenta !== rapida) {
    lenta = lenta.proximo
    rapida = rapida.proximo
  }
  return lenta.valor
}

console.log(entradaDoCiclo(nos[0]))
```

O resultado:

```text saída
C
```

Não é coincidência. Até o encontro, a lebre andou o dobro, e a diferença é um número inteiro de voltas. Do ponto de encontro até a entrada falta a **mesma distância** que do início até a entrada, a menos de voltas completas.

## Com um Set

```js comset.js
const a = { valor: 'A' }
const b = { valor: 'B', proximo: a }
a.proximo = b

function temCiclo(no) {
  const vistos = new Set()
  for (; no; no = no.proximo) {
    if (vistos.has(no)) return true
    vistos.add(no)
  }
  return false
}
console.log(temCiclo(a))
```

O resultado:

```text saída
true
```

| | Tempo | Memória |
| --- | --- | --- |
| Tartaruga e lebre | O(n) | O(1) |
| `Set` de visitados | O(n) | O(n) |

O `Set` é mais claro. Em JavaScript, use-o sem culpa, a não ser que a memória aperte.

## Um brinde: o meio da lista

Quando a lebre chega ao fim, a tartaruga está **no meio**. Uma passada só, sem contar o tamanho antes:

```js meio.js
const criar = (v) => v.reduceRight((proximo, valor) => ({ valor, proximo }), null)
function meio(primeiro) {
  let lenta = primeiro
  for (let r = primeiro; r?.proximo; r = r.proximo.proximo) lenta = lenta.proximo
  return lenta.valor
}
console.log(meio(criar([1, 2, 3, 4, 5])), meio(criar([1, 2, 3, 4])))
```

O resultado:

```text saída
3 3
```

> [!atencao] Ciclos também vivem em objetos comuns
>
> `pedido.cliente = cliente` e `cliente.pedidos = [pedido]` formam um círculo. `JSON.stringify` reclama com "Converting circular structure to JSON", e uma cópia recursiva feita à mão estoura a pilha. Use `structuredClone`, que entende ciclos.
