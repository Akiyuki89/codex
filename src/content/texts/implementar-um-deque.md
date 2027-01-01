> [!definicao]
>
> Para ter O(1) nas **duas pontas**, usa-se a ideia da [fila circular](/conceitos/fila-circular): uma lista cujo fim está colado ao começo, e um número que diz onde o deque **começa**. Entrar pela frente é recuar esse número. Entrar pelo fundo é ocupar a casa seguinte.

> [!analogia] A mesa redonda
>
> Oito cadeiras em volta de uma mesa. Há um grupo sentado junto, e uma **bandeirinha** marca a primeira pessoa. Chegou alguém para a frente? Senta na cadeira **antes** da bandeirinha, e a bandeirinha muda. Chegou para o fundo? Senta **depois** do último. Ninguém se levanta. Lotou? Mudam todos para uma mesa de dezesseis.

```animacao
mesa-redonda-js
```

## O código

```js deque.js
export class Deque {
  #casas = new Array(4).fill(undefined)
  #comeco = 0
  #quantos = 0

  #casa(i) {
    return (this.#comeco + i + this.#casas.length) % this.#casas.length
  }

  #crescer() {
    if (this.#quantos < this.#casas.length) return
    const maior = new Array(this.#casas.length * 2).fill(undefined)
    for (let i = 0; i < this.#quantos; i++) maior[i] = this.#casas[this.#casa(i)]
    this.#casas = maior
    this.#comeco = 0
  }

  porAtras(x) {
    this.#crescer()
    this.#casas[this.#casa(this.#quantos++)] = x
  }
  porNaFrente(x) {
    this.#crescer()
    this.#comeco = this.#casa(-1)
    this.#casas[this.#comeco] = x
    this.#quantos++
  }

  tirarDaFrente() {
    if (!this.#quantos) return undefined
    const x = this.#casas[this.#comeco]
    this.#casas[this.#comeco] = undefined
    this.#comeco = this.#casa(1)
    this.#quantos--
    return x
  }
  tirarDeTras() {
    if (!this.#quantos) return undefined
    const i = this.#casa(--this.#quantos)
    const x = this.#casas[i]
    this.#casas[i] = undefined
    return x
  }

  get frente() { return this.#casas[this.#comeco] }
  get atras() { return this.#quantos ? this.#casas[this.#casa(this.#quantos - 1)] : undefined }
  get tamanho() { return this.#quantos }

  desenhar() {
    return this.#casas.map((x, i) => (i === this.#comeco ? '>' : ' ') + (x ?? '-')).join(' ')
  }
}
```

Tudo gira em torno de `#casa`: "qual é a casa que está `i` lugares depois do começo, dando a volta?". O `+ length` cuida do `-1`, porque em JavaScript `-1 % 4` é `-1`, e não 3.

## Ver a volta acontecer

```js usar.js
import { Deque } from './deque.js'

const d = new Deque()
const mostrar = (acao) => console.log(acao.padEnd(16), d.desenhar())

d.porAtras('Léo')
d.porAtras('Ana')
mostrar('dois atrás')
d.porNaFrente('Rui')
mostrar('Rui na frente')
d.porAtras('Eva')
mostrar('lotou')
d.porNaFrente('Bia')
mostrar('Bia: cresceu')
console.log(d.tirarDaFrente(), d.tirarDeTras(), d.tamanho)
```

O resultado:

```text saída
dois atrás       >Léo  Ana  -  -
Rui na frente     Léo  Ana  - >Rui
lotou             Léo  Ana  Eva >Rui
Bia: cresceu      Rui  Léo  Ana  Eva  -  -  - >Bia
Bia Eva 3
```

O `>` marca o começo. Rui entrou **na frente** e está na última casa: o fim colado no começo. Quando a Bia chegou, a mesa dobrou, e todos foram sentados em ordem antes de ela entrar.

## Quanto ganha

```js medir.js
import { Deque } from './deque.js'

const medir = (f) => {
  const t = performance.now()
  f()
  return performance.now() - t
}
const N = 60_000
const comArray = medir(() => {
  const l = []
  for (let i = 0; i < N; i++) l.unshift(i)
})
const comDeque = medir(() => {
  const d = new Deque()
  for (let i = 0; i < N; i++) d.porNaFrente(i)
})
console.log('mais de 10 vezes mais rápido?', comArray > comDeque * 10)
```

O resultado:

```text saída
mais de 10 vezes mais rápido? true
```

| | Array comum | Deque circular | [Lista duplamente encadeada](/conceitos/lista-duplamente-encadeada) |
| --- | --- | --- | --- |
| Entrar e sair na frente | O(n) | O(1) na média | O(1) |
| Entrar e sair atrás | O(1) | O(1) na média | O(1) |
| Ir ao item do meio | O(1) | O(1) | O(n) |
| Memória | Um bloco | Um bloco, até metade vazio | Um objeto por item |
| Tirar do meio, com o item na mão | O(n) | O(n) | O(1) |

"Na média" por causa do dia da mudança: dobrar custa O(n), e acontece cada vez menos. É o [custo amortizado](/conceitos/custo-amortizado).

> [!atencao] Apagar a casa que vagou
>
> Sem a linha que grava `undefined`, o deque continua segurando um objeto que já saiu, e o coletor de lixo não pode recolhê-lo. Em filas que vivem por dias, isso vira um vazamento de memória lento e difícil de achar.
