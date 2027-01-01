> [!definicao]
>
> **`extends`** diz de qual classe a sua herda. **`super`** é a palavra para falar com a mãe: `super(...)` chama o `constructor` dela, e `super.metodo()` chama um método dela.

> [!analogia] Reforma da casa
>
> Você compra a casa pronta e faz um quarto novo no segundo andar. Antes de subir a parede, o **térreo precisa estar de pé**: é o `super()` vindo primeiro. E, para a luz nova, você puxa um fio **da caixa que já existe**: é o `super.metodo()`.

```animacao
segundo-andar-js
```

## As duas formas do super

```js bolo.js
class Produto {
  constructor(nome, preco) {
    this.nome = nome
    this.preco = preco
  }
  descricao() {
    return `${this.nome}, R$ ${this.preco}`
  }
}

class Sundae extends Produto {
  constructor(nome, preco, calda) {
    super(nome, preco)
    this.calda = calda
  }
  descricao() {
    return `${super.descricao()}, com calda de ${this.calda}`
  }
}

console.log(new Sundae('Sundae', 15, 'uva').descricao())
```

O resultado:

```text saída
Sundae, R$ 15, com calda de uva
```

A filha não copiou o texto da mãe: **acrescentou** ao que ela devolve.

## super antes do this

```js antes.js
class Produto {}
class Sundae extends Produto {
  constructor() {
    this.calda = 'uva'
    super()
  }
}
new Sundae()
```

O resultado:

```text saída
ReferenceError: Must call super constructor in derived class before accessing 'this' or returning from derived constructor
```

Em uma classe filha, quem cria o objeto é a **mãe**. Antes do `super()`, não existe `this`.

Você pode fazer contas antes, desde que não toque em `this`:

```js conta.js
class Pote {
  constructor(bolas) {
    this.bolas = bolas
  }
}
class PoteFamilia extends Pote {
  constructor(pessoas) {
    const bolas = pessoas * 3
    super(bolas)
  }
}
console.log(new PoteFamilia(4).bolas)
```

O resultado:

```text saída
12
```

## Sem constructor, tudo passa direto

```js direto.js
class Produto {
  constructor(nome) {
    this.nome = nome
  }
}
class Picole extends Produto {}

console.log(new Picole('uva'))
```

O resultado:

```text saída
Picole { nome: 'uva' }
```

Só escreva um `constructor` na filha se ela tem algo a acrescentar.

| Escrita | Onde vale | Faz |
| --- | --- | --- |
| `super(...)` | `constructor` da filha | Monta a parte da mãe |
| `super.metodo()` | Qualquer método | Chama a versão da mãe |
| `super.campo` | Métodos | Lê do **protótipo** da mãe, e não do objeto |

> [!atencao] Uma mãe só
>
> `class A extends B, C` não existe. Se você precisa de capacidades de dois lugares, guarde objetos dentro da classe ou use mixins. Precisar de duas mães costuma ser sinal de que o caso é de composição.
