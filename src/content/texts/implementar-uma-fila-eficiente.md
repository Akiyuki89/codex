> [!definicao]
>
> Uma fila **eficiente** faz as duas operações, entrar e sair, em **O(1)**, seja ela de dez ou de um milhão. O truque é não mover os itens: muda-se só a **marca** de onde a fila começa.

> [!analogia] O painel do banco
>
> No banco antigo, a fila era de pé: um saía, e **todos davam um passo**. No banco novo, cada um pega uma senha e fica **sentado**. Quem anda é o **número do painel**: 41, 42, 43. Ninguém se levanta à toa. De vez em quando, alguém recolhe as senhas já chamadas do chão.

```animacao
painel-do-banco-js
```

## Andar o índice

```js fila.js
export class Fila {
  #itens = []
  #comeco = 0

  entrar(x) {
    this.#itens.push(x)
  }

  sair() {
    if (this.tamanho === 0) return undefined
    const x = this.#itens[this.#comeco]
    this.#itens[this.#comeco++] = undefined
    if (this.#comeco > 1000 && this.#comeco * 2 > this.#itens.length) {
      this.#itens = this.#itens.slice(this.#comeco)
      this.#comeco = 0
    }
    return x
  }

  get proximo() {
    return this.#itens[this.#comeco]
  }
  get tamanho() {
    return this.#itens.length - this.#comeco
  }
}
```

```js usar.js
import { Fila } from './fila.js'

const f = new Fila()
for (const c of ['Léo', 'Ana', 'Rui']) f.entrar(c)
console.log(f.sair(), f.sair(), '| próximo:', f.proximo, '| tamanho:', f.tamanho)
console.log(f.sair(), f.sair())
```

O resultado:

```text saída
Léo Ana | próximo: Rui | tamanho: 1
Rui undefined
```

Duas linhas merecem atenção. Gravar `undefined` **solta** o item, para a memória poder ser reaproveitada. E o `if` faz a faxina quando mais da metade da lista já foi usada: copiar custa O(n), mas acontece tão pouco que, na média, cada saída é O(1).

## Comparar

```js medir.js
import { Fila } from './fila.js'

const medir = (f) => {
  const t = performance.now()
  f()
  return performance.now() - t
}
const N = 100_000

const comShift = medir(() => {
  const l = []
  for (let i = 0; i < N; i++) l.push(i)
  while (l.length) l.shift()
})
const comIndice = medir(() => {
  const f = new Fila()
  for (let i = 0; i < N; i++) f.entrar(i)
  while (f.tamanho) f.sair()
})
console.log('mais de 10 vezes mais rápida?', comShift > comIndice * 10)
```

O resultado:

```text saída
mais de 10 vezes mais rápida? true
```

## Com lista encadeada

```js encadeada.js
class Fila {
  #primeiro = null
  #ultimo = null

  entrar(valor) {
    const no = { valor, proximo: null }
    if (this.#ultimo) this.#ultimo.proximo = no
    else this.#primeiro = no
    this.#ultimo = no
  }

  sair() {
    const no = this.#primeiro
    if (!no) return undefined
    this.#primeiro = no.proximo
    if (!this.#primeiro) this.#ultimo = null
    return no.valor
  }
}

const f = new Fila()
f.entrar('Léo')
f.entrar('Ana')
console.log(f.sair(), f.sair(), f.sair())
f.entrar('Eva')
console.log(f.sair())
```

O resultado:

```text saída
Léo Ana undefined
Eva
```

Cada item sabe quem vem **depois**. Sair é apontar para o segundo. A linha que limpa `#ultimo` quando a fila esvazia é a mais esquecida: sem ela, a Eva entraria presa a uma fila que não existe mais.

## Qual escolher

| | Entrar | Sair | Observação |
| --- | --- | --- | --- |
| `push` e `shift` | O(1) | O(n) | O mais curto; bom até alguns milhares |
| Índice de começo | O(1) | O(1) na média | Rápido, um pouco mais de código |
| Lista encadeada | O(1) | O(1) sempre | Um objeto a mais por item |
| [Fila circular](/conceitos/fila-circular) | O(1) | O(1) sempre | Tamanho máximo fixo |

> [!nao] Duas pilhas
>
> Um clássico de entrevista: uma pilha recebe, a outra entrega. Quando a de entrega esvazia, despeja-se a primeira nela, e a ordem **se inverte**. Cada item muda de pilha uma vez só: O(1) amortizado.

> [!atencao] Não otimize a fila de dez
>
> Uma fila com vinte tarefas não fica mais rápida com esta classe. Troque o `shift` quando a fila chega a dezenas de milhares, ou quando a medição mostrar que o tempo está ali.
