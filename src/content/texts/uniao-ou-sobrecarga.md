> [!definicao]
>
> Sobrecarga é a ferramenta mais pesada para variar os argumentos de uma função. Antes dela vêm três mais leves: **união**, **parâmetro opcional** e **generic**. Elas têm uma assinatura só, e o corpo é conferido por inteiro.

> [!analogia] Precisa mesmo de duas placas?
>
> "Traga caixa, leve recibo." "Traga envelope, leve recibo." O Téo olhou as duas placas e pintou uma: "traga **caixa ou envelope**, leve recibo". Menos placa, menos confusão. E quem chega com um embrulho que **pode ser** caixa ou envelope agora é atendido. Antes, não se encaixava em nenhuma.

```animacao
uma-placa-resolve-ts
```

## Mesmo retorno: união

```ts duas.ts
function pesoA(volume: string): number
function pesoA(volume: string[]): number
function pesoA(volume: string | string[]): number {
  return volume.length
}

function pesoB(volume: string | string[]): number {
  return volume.length
}

declare const talvez: string | string[]

pesoB(talvez)
pesoA(talvez)
```

O resultado:

```text saída
duas.ts:14:7 - error TS2769: No overload matches this call.
  The last overload gave the following error.
    Argument of type 'string | string[]' is not assignable to parameter of type 'string[]'.
      Type 'string' is not assignable to type 'string[]'.

14 pesoA(talvez)
         ~~~~~~

  duas.ts:2:10 - The last overload is declared here.
    2 function pesoA(volume: string[]): number
               ~~~~~

  duas.ts:3:10 - The call would have succeeded against this implementation, but implementation signatures of overloads are not externally visible.
    3 function pesoA(volume: string | string[]): number {
               ~~~~~
```

A versão com união aceita o valor incerto. A com sobrecarga **recusa**: ele não cabe inteiro em nenhuma das duas placas. Mais linhas, menos utilidade.

## Muda a quantidade: opcional

Em vez de `cotar(peso)` e `cotar(peso, zona)` como duas assinaturas, escreva uma: `cotar(peso: number, zona?: string): number`.

## Sai o mesmo que entrou: generic

```ts igual.ts
function carimbar<T extends string | number>(valor: T): T {
  console.log('carimbado:', valor)
  return valor
}

let codigo = 'A1'
const a = carimbar(codigo)
//    ^?
let numero = 7
const b = carimbar(numero)
//    ^?
```

O resultado:

```text saída
const a: string
const b: number
carimbado: A1
carimbado: 7
```

Entrou texto, sai texto. Entrou número, sai número. Uma assinatura, e o corpo é conferido.

## Aí sim: sobrecarga

Quando a **saída** é de outro tipo e depende da entrada, as placas fazem diferença:

```ts sim.ts
function ler(campo: 'peso'): number
function ler(campo: 'destino'): string
function ler(campo: 'peso' | 'destino'): number | string {
  return campo === 'peso' ? 4 : 'Recife'
}

console.log(ler('peso') * 2, ler('destino').toUpperCase())
```

O resultado:

```text saída
8 RECIFE
```

Mesmo aqui há outro caminho: um tipo que liga cada nome ao seu valor.

```ts mapa.ts
type Caixa = { peso: number; destino: string }

const caixa: Caixa = { peso: 4, destino: 'Recife' }

function ler<K extends keyof Caixa>(campo: K): Caixa[K] {
  return caixa[campo]
}

console.log(ler('peso') * 2, ler('destino').toUpperCase())
```

O resultado:

```text saída
8 RECIFE
```

Um campo novo na caixa passa a funcionar sem nova placa.

## A escolha

```ramos
O que muda de uma chamada para outra?
Só o tipo de entrada -> União no parâmetro
Só a quantidade de argumentos -> Parâmetro opcional
A saída é igual à entrada -> Generic
A saída depende de um nome de campo -> Generic com keyof
A saída muda de um jeito sem padrão -> Sobrecarga
```

> [!atencao] Duas funções também são uma opção
>
> `buscarUma` e `buscarVarias` dispensam união, generic e sobrecarga. Dois nomes claros costumam ganhar de uma função que adivinha o que você quis.
