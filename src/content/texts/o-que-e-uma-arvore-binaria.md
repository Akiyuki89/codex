> [!definicao]
>
> Uma **árvore binária** é feita de **nós**. Cada nó guarda um valor e tem **até dois filhos**, o da esquerda e o da direita. O primeiro, que ninguém aponta, é a **raiz**. Os que não têm filhos são as **folhas**.

> [!analogia] O jogo das perguntas
>
> "É de fruta?" Sim: esquerda. Não: direita. "É vermelha?" Sim, não. Cada pergunta é um **nó**, com dois caminhos. Você começa sempre pela mesma, a **raiz**, e a cada resposta descarta metade das possibilidades. Quando não há mais pergunta, chegou a uma **folha**: "morango!".

```animacao
jogo-das-perguntas-js
```

## Em JavaScript

Uma árvore é um objeto que contém objetos iguais a ele:

```js arvore.js
export const no = (valor, esquerda = null, direita = null) => ({ valor, esquerda, direita })

export const perguntas = no(
  'é de fruta?',
  no('é vermelha?', no('morango'), no('limão')),
  no('tem café?', no('mocha'), no('baunilha')),
)
```

```js medir.js
import { perguntas } from './arvore.js'

const contar = (n) => (n ? 1 + contar(n.esquerda) + contar(n.direita) : 0)
const altura = (n) => (n ? 1 + Math.max(altura(n.esquerda), altura(n.direita)) : 0)
const folhas = (n) => {
  if (!n) return []
  if (!n.esquerda && !n.direita) return [n.valor]
  return [...folhas(n.esquerda), ...folhas(n.direita)]
}

console.log('nós:', contar(perguntas), '| andares:', altura(perguntas))
console.log('folhas:', folhas(perguntas))
```

O resultado:

```text saída
nós: 7 | andares: 3
folhas: [ 'morango', 'limão', 'mocha', 'baunilha' ]
```

As três funções têm a mesma forma. Árvore vazia: resposta imediata. Senão: pergunte à esquerda, pergunte à direita e **junte**. É a [recursão](/conceitos/caso-base-e-caso-recursivo) no seu lugar natural.

## Andar por ela

```js jogar.js
import { perguntas } from './arvore.js'

function jogar(respostas) {
  let atual = perguntas
  for (const r of respostas) {
    console.log(atual.valor, r ? 'sim' : 'não')
    atual = r ? atual.esquerda : atual.direita
  }
  return atual.valor
}

console.log('→', jogar([true, false]))
```

O resultado:

```text saída
é de fruta? sim
é vermelha? não
→ limão
```

Duas perguntas separaram quatro sabores. Com **vinte**, daria para separar mais de um milhão.

## Desenhar

```js desenhar.js
import { no } from './arvore.js'

function desenhar(n, recuo = '', lado = 'raiz ') {
  if (!n) return
  console.log(recuo + lado + n.valor)
  desenhar(n.esquerda, recuo + '   ', 'esq: ')
  desenhar(n.direita, recuo + '   ', 'dir: ')
}

desenhar(no(8, no(3, no(1), no(6)), no(10, null, no(14))))
```

O resultado:

```text saída
raiz 8
   esq: 3
      esq: 1
      dir: 6
   dir: 10
      dir: 14
```

Note o 10: ele só tem filho à **direita**. Em uma árvore binária, "só à direita" é diferente de "só à esquerda".

## Formas com nome

| Nome | Como é |
| --- | --- |
| Cheia | Todo nó tem 0 ou 2 filhos |
| Completa | Andares preenchidos sem buracos, da esquerda para a direita; é a forma do [heap](/conceitos/heap-binario) |
| Balanceada | Os dois lados têm quase a mesma altura |
| Degenerada | Cada nó tem um filho só: virou uma lista |

Com 1.000 nós, uma árvore balanceada tem 10 andares. Uma degenerada, 1.000. Quase toda a teoria de árvores é sobre **não deixar** a segunda acontecer.

> [!nao] Quando há mais de dois filhos
>
> A página HTML, as pastas do computador e os comentários são árvores em que cada nó tem quantos filhos quiser. Troca-se `esquerda` e `direita` por uma lista `filhos`. As ideias são as mesmas.

> [!atencao] Binária não quer dizer ordenada
>
> Uma árvore binária qualquer não ajuda a achar nada: é preciso olhar todos os nós. Quem acelera a busca é a [árvore binária de busca](/conceitos/arvores-binarias-de-busca), que acrescenta uma regra: menores à esquerda, maiores à direita.
