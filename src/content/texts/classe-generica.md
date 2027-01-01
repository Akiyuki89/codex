> [!definicao]
>
> Uma **classe genérica** tem um espaço em branco no nome: `class Deposito<T>`. Ele é preenchido na criação, com `new Deposito<Caixa>()`, e vale para **todos** os campos e métodos daquele objeto.

> [!analogia] A prateleira com plaquinha
>
> O Téo compra dez prateleiras iguais. Ao montar cada uma, põe uma plaquinha: "**só livros**", "**só vasos**". A prateleira é a mesma, mas, depois da plaquinha, ninguém põe um vaso entre os livros. E quem pega algo dali já sabe que é um livro.

```animacao
plaquinha-da-prateleira-ts
```

## A prateleira

```ts prateleira.ts
class Prateleira<T> {
  #itens: T[] = []

  por(item: T) {
    this.#itens.push(item)
    return this
  }

  tirar(): T | undefined {
    return this.#itens.pop()
  }
}

const livros = new Prateleira<string>()
livros.por('Dom Casmurro').por('Iracema')

const livro = livros.tirar()
//    ^?
console.log(livro)
livros.por(42)
```

O resultado:

```text saída
const livro: string | undefined
prateleira.ts:20:12 - error TS2345: Argument of type 'number' is not assignable to parameter of type 'string'.

20 livros.por(42)
              ~~
```

Uma escrita, e cada objeto com a sua plaquinha.

## Descobrindo pelo construtor

Se o construtor recebe algo do tipo T, não é preciso escrever:

```ts construtor.ts
class Cofre<T> {
  readonly valor: T

  constructor(valor: T) {
    this.valor = valor
  }
}

const cofre = new Cofre({ codigo: 'A1' })
//    ^?
console.log(cofre.valor.codigo)
```

O resultado:

```text saída
const cofre: Cofre<{
    codigo: string;
}>
A1
```

## O repositório

Um **repositório** é um objeto que guarda e busca coisas pelo código. Para buscar, ele precisa que **toda** coisa tenha um código. O `extends` exige isso:

```ts repositorio.ts
interface ComCodigo {
  codigo: string
}

class Repositorio<T extends ComCodigo> {
  #itens = new Map<string, T>()

  salvar(item: T) {
    this.#itens.set(item.codigo, item)
  }

  buscar(codigo: string) {
    return this.#itens.get(codigo) ?? null
  }

  listar(filtro: (item: T) => boolean = () => true) {
    return [...this.#itens.values()].filter(filtro)
  }
}

interface Caixa extends ComCodigo {
  peso: number
}

const caixas = new Repositorio<Caixa>()
caixas.salvar({ codigo: 'A1', peso: 4 })
caixas.salvar({ codigo: 'B2', peso: 90 })

const achada = caixas.buscar('B2')
//    ^?
console.log(achada, caixas.listar((caixa) => caixa.peso < 30))
```

O resultado:

```text saída
const achada: Caixa | null
{ codigo: 'B2', peso: 90 } [ { codigo: 'A1', peso: 4 } ]
```

Para guardar motoristas, `new Repositorio<Motorista>()`, sem escrever mais nada.

Sem um código, o tipo nem é aceito:

```ts recusa.ts
interface ComCodigo {
  codigo: string
}

class Repositorio<T extends ComCodigo> {
  itens: T[] = []
}

new Repositorio<{ nome: string }>()
```

O resultado:

```text saída
recusa.ts:9:17 - error TS2741: Property 'codigo' is missing in type '{ nome: string; }' but required in type 'ComCodigo'.

9 new Repositorio<{ nome: string }>()
                  ~~~~~~~~~~~~~~~~

  recusa.ts:2:3 - 'codigo' is declared here.
    2   codigo: string
        ~~~~~~
```

## Herdar de uma genérica

Você pode preencher o espaço na herança e acrescentar o que é próprio:

```ts herda.ts
class Repositorio<T> {
  protected itens: T[] = []

  salvar(item: T) {
    this.itens.push(item)
  }
}

class RepositorioDePesos extends Repositorio<number> {
  total() {
    return this.itens.reduce((soma, peso) => soma + peso, 0)
  }
}

const pesos = new RepositorioDePesos()
pesos.salvar(4)
pesos.salvar(9)
console.log(pesos.total())
```

O resultado:

```text saída
13
```

## static não conhece o T

```ts estatico.ts
class Prateleira<T> {
  static ultimo: T
}
```

O resultado:

```text saída
estatico.ts:2:18 - error TS2302: Static members cannot reference class type parameters.

2   static ultimo: T
                   ~
```

O membro estático é da **classe**, que é uma só. O T é de cada **objeto**. Não haveria como saber qual.

> [!atencao] O repositório único que faz tudo
>
> `Repositorio<T>` com `salvar` e `buscar` vai bem até a primeira regra própria: "caixa não pode ser apagada". Aí crie uma classe específica, em vez de encher a genérica de opções.
