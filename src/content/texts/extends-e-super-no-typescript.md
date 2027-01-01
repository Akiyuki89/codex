> [!definicao]
>
> **Herança** é uma classe (a filha) que começa com tudo o que outra (a mãe) já tem. Escreve-se com **`extends`**. A palavra **`super`** fala com a mãe: `super(...)` chama o construtor dela, e `super.metodo()` chama um método dela.

> [!analogia] O projeto que parte de outro
>
> O Téo já tem o projeto da caixa comum. Para a caixa de vidro, ele não desenha tudo de novo. Escreve: "**igual à comum, mais** um forro de espuma". Mas a ordem importa: primeiro se monta a caixa comum, e só **depois** se cola o forro.

```animacao
projeto-que-parte-de-outro-ts
```

## Partir de outra

```ts vidro.ts
class Caixa {
  readonly codigo: string
  readonly peso: number

  constructor(codigo: string, peso: number) {
    this.codigo = codigo
    this.peso = peso
  }

  descrever() {
    return `${this.codigo}, ${this.peso} kg`
  }
}

class CaixaDeVidro extends Caixa {
  readonly forro: string

  constructor(codigo: string, peso: number, forro: string) {
    super(codigo, peso)
    this.forro = forro
  }

  override descrever() {
    return `${super.descrever()}, com forro de ${this.forro}`
  }
}

const vidro = new CaixaDeVidro('V1', 8, 'espuma')
console.log(vidro.descrever())
console.log(vidro instanceof Caixa)
```

O resultado:

```text saída
V1, 8 kg, com forro de espuma
true
```

Uma `CaixaDeVidro` **é** uma `Caixa`. Cabe em qualquer lugar que peça uma.

## super vem primeiro

```ts ordem.ts
class Caixa {
  peso = 1
}

class SemSuper extends Caixa {
  forro: string

  constructor(forro: string) {
    this.forro = forro
  }
}

class Atrasada extends Caixa {
  forro: string

  constructor(forro: string) {
    this.forro = forro
    super()
  }
}
```

O resultado:

```text saída
ordem.ts(8,3): error TS2377: Constructors for derived classes must contain a 'super' call.
ordem.ts(9,5): error TS17009: 'super' must be called before accessing 'this' in the constructor of a derived class.
ordem.ts(17,5): error TS17009: 'super' must be called before accessing 'this' in the constructor of a derived class.
```

Antes do `super()`, o objeto ainda não existe, e `this` não tem onde se apoiar.

Se a filha não tem construtor, não é preciso escrever nada: ela usa o da mãe.

## A filha não pode prometer menos

Quem recebe uma `Caixa` vai chamar os métodos do jeito que a `Caixa` anuncia. A filha precisa aguentar:

```ts menos.ts
class Caixa {
  pesar(unidade: string) {
    return 4
  }
}

class Exigente extends Caixa {
  override pesar(unidade: string, balanca: string) {
    return 4
  }
}

class Muda extends Caixa {
  override pesar(unidade: string) {
    return 'quatro'
  }
}
```

O resultado:

```text saída
menos.ts(8,12): error TS2416: Property 'pesar' in type 'Exigente' is not assignable to the same property in base type 'Caixa'.
  Type '(unidade: string, balanca: string) => number' is not assignable to type '(unidade: string) => number'.
    Target signature provides too few arguments. Expected 2 or more, but got 1.
menos.ts(14,12): error TS2416: Property 'pesar' in type 'Muda' is not assignable to the same property in base type 'Caixa'.
  Type '(unidade: string) => string' is not assignable to type '(unidade: string) => number'.
    Type 'string' is not assignable to type 'number'.
```

A primeira passou a exigir um argumento que ninguém vai mandar. A segunda trocou o tipo da resposta. Acrescentar um parâmetro **opcional** pode.

## Herdar ou guardar

Herança é uma ligação forte: mudou a mãe, mudaram todas as filhas. Antes de usar, faça o teste da frase:

| Frase | Use |
| --- | --- |
| "Uma caixa de vidro **é uma** caixa" | `extends` |
| "Um caminhão **tem** caixas" | Um campo `caixas: Caixa[]` |
| "Um pedido **usa** uma balança" | Um parâmetro no construtor |
| "Quero aproveitar duas funções dela" | Funções soltas em um módulo |

Na dúvida, guarde um campo. Trocar um campo depois é tranquilo; desfazer uma herança de três andares, não.

> [!nao] Herdar de classes prontas
>
> `class PesoInvalido extends Error` funciona bem e é o uso mais comum no dia a dia. Com o JavaScript gerado moderno, `instanceof` responde certo.

> [!atencao] Não chame um método trocável no construtor da mãe
>
> Quando a mãe chama `this.descrever()` no construtor, roda a versão **da filha**, cujos campos ainda não foram preenchidos. O conferente não avisa, e sai `undefined`.
