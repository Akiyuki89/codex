> [!definicao]
>
> Uma função pode ter **vários espaços em branco**: `<Entrada, Saida>`. Cada um é descoberto por conta própria, e um pode **depender** do outro.

> [!analogia] O formulário de troca
>
> No balcão de trocas, o formulário tem dois espaços: "entrego **_____** e levo **_____**". São palavras diferentes, e tudo bem. Já em "entrego uma **_____** e quero a **_____** dela", o segundo só aceita uma **parte** do primeiro: a tampa da caixa, sim; a tampa do vento, não.

```animacao
formulario-de-troca-ts
```

## Entrada e saída diferentes

```ts converter.ts
function converterTodos<Entrada, Saida>(
  itens: Entrada[],
  como: (item: Entrada) => Saida,
): Saida[] {
  const saida: Saida[] = []
  for (const item of itens) saida.push(como(item))
  return saida
}

const textos = converterTodos([4, 9], (peso) => `${peso} kg`)
//    ^?
console.log(textos)
```

O resultado:

```text saída
const textos: string[]
[ '4 kg', '9 kg' ]
```

`Entrada` veio da lista. `Saida` veio do que a função de dentro devolveu. Ninguém escreveu nada.

Com um T só, entrada e saída teriam de ser iguais, e a conversão não passaria.

## A ordem das pistas

O conferente lê da esquerda para a direita. Descobriu `Entrada` na lista, e por isso já sabe o tipo de `peso` na função seguinte. Ao desenhar a sua, ponha os **dados antes** e a **função depois**.

## Um depende do outro

"Um campo **deste** objeto" se escreve ligando os dois:

```ts depende.ts
function ler<Objeto, Campo extends keyof Objeto>(objeto: Objeto, campo: Campo) {
  return objeto[campo]
}

const caixa = { codigo: 'A1', peso: 4 }

const peso = ler(caixa, 'peso')
//    ^?
console.log(peso)
ler(caixa, 'altura')
```

O resultado:

```text saída
const peso: number
depende.ts:10:12 - error TS2345: Argument of type '"altura"' is not assignable to parameter of type '"codigo" | "peso"'.

10 ler(caixa, 'altura')
              ~~~~~~~~
```

`keyof Objeto` são os nomes dos campos. Ele tem um artigo próprio.

## Corrente de conversões

Três tipos, um ligado ao seguinte:

```ts corrente.ts
function emendar<A, B, C>(primeira: (a: A) => B, segunda: (b: B) => C) {
  return (entrada: A) => segunda(primeira(entrada))
}

const lerPeso = (texto: string) => Number(texto)
const ehPesado = (peso: number) => peso > 30

const conferir = emendar(lerPeso, ehPesado)
//    ^?
console.log(conferir('42'))

emendar(ehPesado, lerPeso)
```

O resultado:

```text saída
const conferir: (entrada: string) => boolean
corrente.ts:12:9 - error TS2345: Argument of type '(peso: number) => boolean' is not assignable to parameter of type '(a: number) => string'.
  Type 'boolean' is not assignable to type 'string'.

12 emendar(ehPesado, lerPeso)
           ~~~~~~~~
```

A saída da primeira tem de ser a entrada da segunda. Invertidas, não encaixam.

## Quantos são demais?

| Quantidade | Costume |
| --- | --- |
| Um | `T` |
| Dois | `K, V` ou `Entrada, Saida` |
| Três ou mais | Nomes inteiros, sempre |

Se quem usa a função precisa **escrever** os tipos à mão, e são três, algo está errado. Uma boa função genérica quase sempre se resolve sozinha.

> [!atencao] Dois parâmetros que nunca se encontram
>
> `<T, U>(a: T, b: U): void` não liga nada com nada. `(a: unknown, b: unknown)` diz o mesmo e não assusta ninguém.
