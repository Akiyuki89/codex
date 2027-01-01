> [!definicao]
>
> Uma **classe** é um molde para criar objetos parecidos. Os **campos** são o que cada objeto guarda. O **construtor** é a função que roda na hora de criar, com `new`. No TypeScript, cada campo é **declarado** com o seu tipo.

> [!analogia] O projeto da caixa
>
> Antes de montar caixas, o Téo desenha o **projeto**: "toda caixa tem código, peso e uma lista de selos". Depois, na bancada, alguém monta uma de verdade e preenche. Se o montador tentar colar um "cheiro" que não está no projeto, o conferente para: esse campo não existe.

```animacao
projeto-da-caixa-ts
```

## Do projeto ao objeto

```ts caixa.ts
class Caixa {
  codigo: string
  peso: number
  selos: string[] = []
  aberta = false

  constructor(codigo: string, peso: number) {
    this.codigo = codigo
    this.peso = peso
  }

  selar(selo: string) {
    this.selos.push(selo)
  }
}

const caixa = new Caixa('A1', 4)
caixa.selar('frágil')

console.log(caixa)
```

O resultado:

```text saída
Caixa { codigo: 'A1', peso: 4, selos: [ 'frágil' ], aberta: false }
```

| Parte | O que faz |
| --- | --- |
| `codigo: string` | Declara o campo e o tipo |
| `selos: string[] = []` | Declara e já preenche |
| `aberta = false` | Preenche; o tipo `boolean` é deduzido |
| `this.codigo = codigo` | Preenche com o que veio de fora |

`selos` precisou de anotação porque uma lista vazia não diz o que vai guardar.

## Diferença para o JavaScript

Em JavaScript, dá para inventar um campo dentro do construtor. Aqui, não:

```ts inventa.ts
class Caixa {
  constructor(codigo: string) {
    this.codigo = codigo
  }
}
```

O resultado:

```text saída
inventa.ts:3:10 - error TS2339: Property 'codigo' does not exist on type 'Caixa'.

3     this.codigo = codigo
           ~~~~~~
```

Parece burocracia, mas é o que impede o erro de digitação. Com o projeto escrito, `this.codgo = codigo` também seria recusado.

## Quem cria também é conferido

```ts cria.ts
class Caixa {
  codigo: string
  peso: number

  constructor(codigo: string, peso: number) {
    this.codigo = codigo
    this.peso = peso
  }
}

new Caixa('A1')
const caixa = new Caixa('A1', 4)
caixa.peso = 'leve'
caixa.altura
```

O resultado:

```text saída
cria.ts(11,1): error TS2554: Expected 2 arguments, but got 1.
cria.ts(13,1): error TS2322: Type 'string' is not assignable to type 'number'.
cria.ts(14,7): error TS2339: Property 'altura' does not exist on type 'Caixa'.
```

Argumento faltando, tipo trocado e campo que não existe.

## Campos que podem faltar

Um campo opcional leva `?`, como em qualquer objeto: `observacao?: string`. Um campo que existe, mas começa vazio, fica mais claro com `null`: `entregueEm: Date | null = null`.

## O construtor pode ter reservas

```ts reserva.ts
class Caixa {
  codigo: string
  peso: number

  constructor(codigo: string, peso = 1) {
    this.codigo = codigo
    this.peso = peso
  }
}

console.log(new Caixa('B2').peso)
```

O resultado:

```text saída
1
```

O construtor não tem tipo de retorno: ele sempre entrega o objeto novo.

> [!nao] Preciso mesmo de uma classe?
>
> Se é só um punhado de dados, um `type` e um objeto entre chaves resolvem com menos linhas. A classe compensa quando os dados vêm com **regras** que precisam ser protegidas.

> [!atencao] Um objeto igual não é uma Caixa de verdade
>
> `{ codigo: 'A1', peso: 4 }` pode caber no tipo `Caixa`, se a classe só tiver esses campos. Mas não tem os métodos nem passa em `instanceof Caixa`.
