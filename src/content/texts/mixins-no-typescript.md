> [!definicao]
>
> Um **mixin** é uma função que recebe uma **classe** e devolve uma **classe nova**, com algo a mais. Como uma classe só pode ter uma mãe, os mixins são a saída para juntar comportamentos de origens diferentes.

> [!analogia] A estação de acessórios
>
> Um carrinho só sai de uma fábrica. Mas depois ele passa por **estações**: uma põe freio, outra põe buzina. Cada estação recebe um carrinho **qualquer** e devolve o mesmo carrinho com um acessório. Dá para passar por uma, por duas ou por nenhuma.

```animacao
estacao-de-acessorios-ts
```

## O limite da herança

"Caixa rastreável" e "caixa com seguro" são duas coisas. E a caixa rastreável **com** seguro? `class X extends A, B` não existe para classes.

## Uma função que aumenta uma classe

```ts mixin.ts
type Construtor = new (...args: any[]) => object

function Rastreavel<Base extends Construtor>(Mae: Base) {
  return class extends Mae {
    passos: string[] = []

    passouPor(lugar: string) {
      this.passos.push(lugar)
      return this
    }
  }
}

function ComSeguro<Base extends Construtor>(Mae: Base) {
  return class extends Mae {
    valorDeclarado = 0
  }
}

class Caixa {
  readonly codigo: string

  constructor(codigo: string) {
    this.codigo = codigo
  }
}

class CaixaCompleta extends ComSeguro(Rastreavel(Caixa)) {}

const caixa = new CaixaCompleta('A1')
caixa.valorDeclarado = 900
caixa.passouPor('Recife').passouPor('Natal')

console.log(caixa.codigo, caixa.valorDeclarado, caixa.passos)
```

O resultado:

```text saída
A1 900 [ 'Recife', 'Natal' ]
```

Os três conjuntos de campos estão lá, todos com tipo. Um nome errado é acusado como em qualquer classe.

## Entendendo as peças

| Pedaço | O que diz |
| --- | --- |
| `new (...args: any[]) => object` | "Algo que se cria com `new`, com quaisquer argumentos" |
| `<Base extends Construtor>` | "A classe exata que você me der" |
| `return class extends Mae` | Uma classe nova, criada na hora |
| `ComSeguro(Rastreavel(Caixa))` | Leia de dentro para fora |

O `any[]` é um dos raros lugares em que o TypeScript **exige** `any`: a regra dos mixins pede essa forma exata no construtor.

## Exigir algo da classe

Um mixin pode pedir que a mãe já tenha certo campo:

```ts exige.ts
type ComCodigo = new (...args: any[]) => { codigo: string }

function Etiquetavel<Base extends ComCodigo>(Mae: Base) {
  return class extends Mae {
    etiqueta() {
      return `[${this.codigo}]`
    }
  }
}

class Caixa {
  codigo = 'A1'
}

class Parafuso {
  tamanho = 3
}

console.log(new (Etiquetavel(Caixa))().etiqueta())
Etiquetavel(Parafuso)
```

O resultado:

```text saída
exige.ts:20:13 - error TS2345: Argument of type 'typeof Parafuso' is not assignable to parameter of type 'ComCodigo'.
  Property 'codigo' is missing in type 'Parafuso' but required in type '{ codigo: string; }'.

20 Etiquetavel(Parafuso)
               ~~~~~~~~

  exige.ts:1:44 - 'codigo' is declared here.
    1 type ComCodigo = new (...args: any[]) => { codigo: string }
                                                 ~~~~~~
```

## O caminho mais curto

Muitas vezes, guardar um objeto resolve com menos cerimônia:

```ts campo.ts
class Rastro {
  passos: string[] = []

  passouPor(lugar: string) {
    this.passos.push(lugar)
  }
}

class Caixa {
  readonly rastro = new Rastro()
  valorDeclarado = 0
}

const caixa = new Caixa()
caixa.rastro.passouPor('Recife')
console.log(caixa.rastro.passos)
```

O resultado:

```text saída
[ 'Recife' ]
```

Qualquer pessoa entende isso sem conhecer mixins.

> [!atencao] Nomes que se atropelam
>
> Se dois mixins criam um campo `passos`, o de fora substitui o de dentro. Dependendo dos tipos, pode não haver aviso. Com campos separados, como `caixa.rastro.passos`, não há colisão.
