> [!definicao]
>
> **`implements`** é uma promessa escrita no alto da classe: "eu tenho tudo o que esta interface pede". O conferente lê a promessa e cobra item por item.

> [!analogia] Assinar o contrato
>
> O Téo só trabalha com transportadoras que **cotam** e **rastreiam**. Uma transportadora pode fazer as duas coisas sem nunca ter assinado nada, e serviria. Mas, quando ela **assina o contrato**, alguém confere a lista **antes** do primeiro dia. Se faltar o rastreio, descobre-se na assinatura, e não com a caixa na rua.

```animacao
assinar-o-contrato-ts
```

## A promessa

```ts contrato.ts
interface Transportadora {
  cotar(peso: number): number
  rastrear(codigo: string): string
}

class Veloz implements Transportadora {
  cotar(peso: number) {
    return peso * 4
  }

  rastrear(codigo: string) {
    return `${codigo} a caminho`
  }
}

const veloz = new Veloz()
console.log(veloz.cotar(5), veloz.rastrear('A1'))
```

O resultado:

```text saída
20 A1 a caminho
```

## A cobrança

```ts cobranca.ts
interface Transportadora {
  cotar(peso: number): number
  rastrear(codigo: string): string
}

class Lenta implements Transportadora {
  cotar(peso: number) {
    return `R$ ${peso * 4}`
  }
}
```

O resultado:

```text saída
cobranca.ts:7:3 - error TS2416: Property 'cotar' in type 'Lenta' is not assignable to the same property in base type 'Transportadora'.
  Type '(peso: number) => string' is not assignable to type '(peso: number) => number'.
    Type 'string' is not assignable to type 'number'.

7   cotar(peso: number) {
    ~~~~~
```

O erro aparece **na classe**, que é onde se conserta.

## Ela não preenche nada

Muita gente espera que `implements` traga os campos ou os tipos da interface. Não traz:

```ts nada.ts
interface Transportadora {
  nome: string
  cotar(peso: number): number
}

class Veloz implements Transportadora {
  nome = 'Veloz'

  cotar(peso) {
    return peso * 4
  }
}
```

O resultado:

```text saída
nada.ts:9:9 - error TS7006: Parameter 'peso' implicitly has an 'any' type.

9   cotar(peso) {
          ~~~~
```

O parâmetro `peso` precisa da **sua** anotação, mesmo que a interface já diga o tipo. A classe é conferida depois de pronta, e não preenchida.

## Sem a palavra também serve

```ts sem.ts
interface ComPeso {
  peso: number
}

class Caixa {
  peso = 4
}

const medir = (coisa: ComPeso) => coisa.peso

console.log(medir(new Caixa()))
```

O resultado:

```text saída
4
```

A tipagem é pelo formato. Então por que escrever `implements`?

| Com `implements` | Sem |
| --- | --- |
| O erro aparece na classe | O erro aparece onde ela é usada |
| Quem lê sabe a intenção | Precisa adivinhar |
| O editor preenche os métodos que faltam | Não preenche |

## A classe pode ter mais

O contrato é o **mínimo**. A classe pode ter outros métodos e pode aceitar **mais** do que foi pedido. Por exemplo, `cotar(peso: number, urgente = false)` cumpre `cotar(peso: number): number`.

O que não pode é exigir mais: um segundo parâmetro obrigatório seria recusado.

> [!nao] implements com type
>
> Funciona com um `type`, desde que ele descreva um objeto. Não funciona com uma união: `class X implements A | B` é erro, porque a classe não saberia qual cumprir.

> [!atencao] Interface não chega ao programa
>
> `veloz instanceof Transportadora` não compila, porque a interface some. Para perguntar com o programa rodando, confira se o método existe ou use uma classe abstrata.
