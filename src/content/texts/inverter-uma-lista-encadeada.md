> [!definicao]
>
> **Inverter** uma lista encadeada é fazer cada nó apontar para quem vinha **antes** dele. O último vira o primeiro. Os nós não saem do lugar: só as **setas** mudam de direção.

> [!analogia] A fila que vira de costas
>
> Cada pessoa da fila está com a mão no ombro da **seguinte**. Você vai da primeira à última dizendo: "solte, vire-se e ponha a mão no ombro de quem estava **atrás** de você". O detalhe: antes de a pessoa soltar, você precisa **olhar quem é a próxima**. Se ela soltar primeiro, você não sabe mais para onde ir.

```animacao
fila-de-costas-js
```

## O código

```js inverter.js
const criar = (valores) => valores.reduceRight((proximo, valor) => ({ valor, proximo }), null)

const desenhar = (no) => {
  const partes = []
  for (; no; no = no.proximo) partes.push(no.valor)
  return [...partes, 'fim'].join(' → ')
}

function inverter(primeiro) {
  let anterior = null
  let atual = primeiro
  while (atual) {
    const proximo = atual.proximo
    atual.proximo = anterior
    anterior = atual
    atual = proximo
    console.log('virada:', desenhar(anterior).padEnd(28), '| falta:', desenhar(atual))
  }
  return anterior
}

const fila = criar(['Ana', 'Rui', 'Eva'])
console.log('antes: ', desenhar(fila))
console.log('depois:', desenhar(inverter(fila)))
```

O resultado:

```text saída
antes:  Ana → Rui → Eva → fim
virada: Ana → fim                    | falta: Rui → Eva → fim
virada: Rui → Ana → fim              | falta: Eva → fim
virada: Eva → Rui → Ana → fim        | falta: fim
depois: Eva → Rui → Ana → fim
```

O corpo do laço tem quatro linhas, e a ordem delas é o algoritmo:

| Linha | Em palavras |
| --- | --- |
| `proximo = atual.proximo` | Anoto quem vem depois |
| `atual.proximo = anterior` | Viro a seta |
| `anterior = atual` | Este já foi |
| `atual = proximo` | Vou para o que anotei |

No fim, `atual` é `null`, e `anterior` é o novo primeiro.

## Por que não usar um array?

```js array.js
const criar = (valores) => valores.reduceRight((proximo, valor) => ({ valor, proximo }), null)

const valores = []
for (let no = criar(['Ana', 'Rui', 'Eva']); no; no = no.proximo) valores.push(no.valor)
console.log(valores.toReversed())
```

O resultado:

```text saída
[ 'Eva', 'Rui', 'Ana' ]
```

Funciona, e gasta memória para uma segunda lista inteira. A versão das setas usa **três variáveis**, tenha a lista dez ou dez milhões de nós.

## Com recursão

```js recursiva.js
const criar = (valores) => valores.reduceRight((proximo, valor) => ({ valor, proximo }), null)

function inverter(no) {
  if (!no || !no.proximo) return no
  const novoPrimeiro = inverter(no.proximo)
  no.proximo.proximo = no
  no.proximo = null
  return novoPrimeiro
}

const r = inverter(criar(['Ana', 'Rui', 'Eva']))
console.log(r.valor, r.proximo.valor, r.proximo.proximo.valor, r.proximo.proximo.proximo)
```

O resultado:

```text saída
Eva Rui Ana null
```

Vai até o último e vira as setas **na volta**. `no.proximo.proximo = no` se lê: "quem vem depois de mim, aponte para mim". É elegante, gasta O(n) de pilha e estoura em listas de dezenas de milhares.

| | Tempo | Memória |
| --- | --- | --- |
| Três variáveis | O(n) | O(1) |
| Copiar para um array | O(n) | O(n) |
| Recursão | O(n) | O(n), na pilha |

> [!nao] Para que serve na vida real
>
> É uma pergunta famosa de entrevista porque mostra se a pessoa controla as setas. Na prática, aparece como parte de outros problemas: inverter só um trecho, conferir se uma lista é palíndroma, ler do fim para o começo uma lista que só tem uma direção.

> [!atencao] O primeiro precisa apontar para o nada
>
> Na versão recursiva, sem `no.proximo = null`, os dois primeiros ficam apontando **um para o outro**. Quem percorrer a lista nunca mais sai dali.
