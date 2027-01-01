> [!definicao]
>
> Um array **serve** de pilha, e deixa fazer muito mais do que devia: inserir no meio, apagar o primeiro, ordenar. Criar uma **classe** tranca essas portas. Quem usa só consegue o que faz sentido em uma pilha.

> [!analogia] O porta-pratos com mola
>
> No refeitório, os pratos ficam em um **tubo com mola**. Só o de cima aparece. Não há como puxar o do meio, mesmo querendo. O tubo **garante** a regra, e ninguém precisa confiar na boa vontade dos outros. A classe é o tubo.

```animacao
tubo-de-pratos-js
```

## A classe

```js pilha.js
export class Pilha {
  #itens = []

  por(x) {
    this.#itens.push(x)
    return this
  }
  tirar() {
    if (this.vazia) throw new Error('a pilha está vazia')
    return this.#itens.pop()
  }
  get topo() {
    return this.#itens.at(-1)
  }
  get tamanho() {
    return this.#itens.length
  }
  get vazia() {
    return this.#itens.length === 0
  }
  *[Symbol.iterator]() {
    for (let i = this.#itens.length - 1; i >= 0; i--) yield this.#itens[i]
  }
}
```

```js usar.js
import { Pilha } from './pilha.js'

const pratos = new Pilha().por('azul').por('verde').por('branco')
console.log(pratos.topo, pratos.tamanho, [...pratos])
console.log(pratos.tirar(), pratos.tirar(), pratos.tirar())

try {
  pratos.tirar()
} catch (erro) {
  console.log(erro.message)
}
```

O resultado:

```text saída
branco 3 [ 'branco', 'verde', 'azul' ]
branco verde azul
a pilha está vazia
```

Diferente do array, `tirar` de uma pilha vazia dá **erro**, e não `undefined`. Foi uma escolha: esse engano costuma ser um defeito do programa. E percorrer a pilha mostra do topo para baixo.

## Qual é o menor preço da pilha?

Procurar custaria O(n). O truque é anotar, **junto de cada prato**, o menor que havia até ali:

```js minimo.js
class PilhaComMinimo {
  #itens = []
  por(valor) {
    this.#itens.push({ valor, menor: Math.min(valor, this.menor ?? Infinity) })
  }
  tirar() {
    return this.#itens.pop()?.valor
  }
  get menor() {
    return this.#itens.at(-1)?.menor
  }
}

const p = new PilhaComMinimo()
for (const x of [8, 5, 9, 3]) {
  p.por(x)
  console.log(`pôs ${x}, menor: ${p.menor}`)
}
p.tirar()
console.log('tirou o 3, menor:', p.menor)
```

O resultado:

```text saída
pôs 8, menor: 8
pôs 5, menor: 5
pôs 9, menor: 5
pôs 3, menor: 3
tirou o 3, menor: 5
```

Tirou o 3, e o menor **voltou** a ser 5, sem procurar. Cada andar da pilha lembra como as coisas estavam quando ele era o topo. Um número a mais por item comprou uma resposta O(1).

## Uma calculadora com pilha

Algumas calculadoras recebem a conta com o sinal **depois** dos números: `3 4 + 2 *` quer dizer `(3 + 4) * 2`. Não precisa de parênteses:

```js calcular.js
function calcular(conta) {
  const pilha = []
  const contas = { '+': (a, b) => a + b, '-': (a, b) => a - b, '*': (a, b) => a * b, '/': (a, b) => a / b }
  for (const parte of conta.split(' ')) {
    if (parte in contas) {
      const b = pilha.pop()
      const a = pilha.pop()
      pilha.push(contas[parte](a, b))
    } else pilha.push(Number(parte))
    console.log(parte.padEnd(2), '→', pilha.join(' '))
  }
  return pilha.pop()
}

console.log(calcular('3 4 + 2 *'))
```

O resultado:

```text saída
3  → 3
4  → 3 4
+  → 7
2  → 7 2
*  → 14
14
```

Número vai para a pilha. Sinal tira **dois**, calcula e põe o resultado. Atenção à ordem: o primeiro que sai é o **segundo** da conta, e isso importa na subtração e na divisão. O WebAssembly e a máquina virtual do Java são descritos assim: instruções que tiram e põem valores em uma pilha.

| | Array direto | Classe Pilha |
| --- | --- | --- |
| Código | Nenhum | Vinte linhas |
| Impede mexer no meio | Não | Sim |
| Mensagem de erro clara | Não | Sim |
| Quando usar | Dentro de uma função | Compartilhada pelo programa |

> [!atencao] Não devolva o array de dentro
>
> Um método `get itens() { return this.#itens }` joga fora toda a proteção: quem receber pode dar `splice` nele. Devolva uma **cópia**, `[...this.#itens]`, ou só o iterador.
