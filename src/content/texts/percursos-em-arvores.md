> [!definicao]
>
> **Percorrer** uma árvore é visitar cada nó uma vez. Como há dois lados, existe mais de uma ordem possível. As três primeiras diferem só em **quando** o próprio nó é visitado: antes, no meio ou depois dos filhos.

> [!analogia] A visita ao prédio da empresa
>
> O **chefe que se apresenta primeiro** e só depois manda falar com a equipe: **pré-ordem**. O chefe que só fecha o relatório **depois** de receber o de cada um da equipe: **pós-ordem**. E o entregador de panfletos, que faz o **primeiro andar inteiro**, depois o segundo, depois o terceiro: **por nível**. O prédio é o mesmo.

```animacao
visita-ao-predio-js
```

## Os três, lado a lado

```text
          8
        /   \
       3     10
      / \      \
     1   6     14
```

```js percursos.js
export const no = (valor, esquerda = null, direita = null) => ({ valor, esquerda, direita })
export const raiz = no(8, no(3, no(1), no(6)), no(10, null, no(14)))

export function* preOrdem(n) {
  if (!n) return
  yield n.valor
  yield* preOrdem(n.esquerda)
  yield* preOrdem(n.direita)
}
export function* emOrdem(n) {
  if (!n) return
  yield* emOrdem(n.esquerda)
  yield n.valor
  yield* emOrdem(n.direita)
}
export function* posOrdem(n) {
  if (!n) return
  yield* posOrdem(n.esquerda)
  yield* posOrdem(n.direita)
  yield n.valor
}
```

```js usar.js
import { raiz, preOrdem, emOrdem, posOrdem } from './percursos.js'

console.log('pré-ordem:', [...preOrdem(raiz)].join(' '))
console.log('em ordem: ', [...emOrdem(raiz)].join(' '))
console.log('pós-ordem:', [...posOrdem(raiz)].join(' '))
```

```text saída
pré-ordem: 8 3 1 6 10 14
em ordem:  1 3 6 8 10 14
pós-ordem: 1 6 3 14 10 8
```

Compare as funções: só a linha `yield n.valor` muda de lugar.

A do meio saiu **em ordem crescente**. Não é sorte: esta é uma [árvore de busca](/conceitos/arvores-binarias-de-busca), com menores à esquerda e maiores à direita.

## Por nível

Aqui a recursão não ajuda. Quem ajuda é uma **fila**: ao visitar um nó, os filhos dele vão para o fim.

```js nivel.js
import { raiz } from './percursos.js'

function porNivel(raiz) {
  const niveis = []
  let andar = [raiz]
  while (andar.length) {
    niveis.push(andar.map((n) => n.valor))
    andar = andar.flatMap((n) => [n.esquerda, n.direita]).filter(Boolean)
  }
  return niveis
}

console.log(porNivel(raiz))
```

O resultado:

```text saída
[ [ 8 ], [ 3, 10 ], [ 1, 6, 14 ] ]
```

Esta versão troca a fila por uma lista **por andar**, o que já separa os níveis. É a [busca em largura](/conceitos/busca-em-largura) aplicada a uma árvore.

## Para que serve cada um

| Percurso | Uso |
| --- | --- |
| Pré-ordem | Copiar a árvore, mostrar um índice, gerar HTML |
| Em ordem | Listar uma árvore de busca já ordenada |
| Pós-ordem | Tamanho de pastas, calcular expressões, apagar de baixo para cima |
| Por nível | Achar o mais próximo da raiz, organograma por andar |

Um exemplo de **pós-ordem**: a conta `(3 + 4) * 2` como árvore. Não dá para multiplicar antes de somar:

```js conta.js
const no = (valor, esquerda, direita) => ({ valor, esquerda, direita })
const conta = no('*', no('+', no(3), no(4)), no(2))

function calcular(n) {
  if (typeof n.valor === 'number') return n.valor
  const a = calcular(n.esquerda)
  const b = calcular(n.direita)
  return n.valor === '+' ? a + b : a * b
}
console.log(calcular(conta))
```

O resultado:

```text saída
14
```

Todos visitam cada nó uma vez: O(n) de tempo. De memória, os três primeiros gastam a **altura** da árvore, e o por nível, o **andar mais largo**.

> [!atencao] Achar o primeiro não pede a árvore toda
>
> `[...emOrdem(raiz)][0]` percorre tudo para usar um. Como escrevemos [generators](/conceitos/generators-e-yield), `emOrdem(raiz).next().value` para assim que tem a resposta. Com uma versão que junta tudo em uma lista, isso não seria possível.
