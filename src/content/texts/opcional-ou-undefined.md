> [!definicao]
>
> `observacao?: string` e `observacao: string | undefined` aceitam os mesmos **valores**. A diferença está na **chamada**: no primeiro, o argumento pode nem ser escrito; no segundo, é obrigatório escrever alguma coisa.

> [!analogia] "Pule se quiser" e "marque sim ou não"
>
> No primeiro formulário, o campo "seguro" está lá no fim, e dá para entregar sem ver. No segundo, há dois quadradinhos: ( ) com seguro ( ) **sem seguro**. Você pode recusar o seguro, mas tem de **dizer** que recusou. Ninguém pode alegar que não viu.

```animacao
dizer-que-nao-quer-ts
```

## A diferença na chamada

```ts seguro.ts
function enviarA(codigo: string, seguro?: number) {
  return seguro ?? 'sem seguro'
}

function enviarB(codigo: string, seguro: number | undefined) {
  return seguro ?? 'sem seguro'
}

enviarA('A1')
enviarB('A1', undefined)
enviarB('A1')
```

O resultado:

```text saída
seguro.ts:11:1 - error TS2554: Expected 2 arguments, but got 1.

11 enviarB('A1')
   ~~~~~~~

  seguro.ts:5:34 - An argument for 'seguro' was not provided.
    5 function enviarB(codigo: string, seguro: number | undefined) {
                                       ~~~~~~~~~~~~~~~~~~~~~~~~~~
```

Só a última é recusada: `enviarB` exige que você **se manifeste**.

Por dentro, as duas funções são idênticas: nas duas, `seguro` pode ser `undefined`.

## Quando forçar a resposta

Imagine que você acrescenta um parâmetro a uma função usada em quarenta lugares.

- Com `?`, nenhum deles reclama. Você pode esquecer de revisar trinta e nove.
- Com `| undefined`, o conferente lista **os quarenta**, e você decide um por um.

| Situação | Melhor forma |
| --- | --- |
| Um extra que a maioria não usa | `?` |
| Uma decisão que custa caro se esquecida | `\| undefined` |
| Uma função interna que só repassa um valor | `\| undefined` |
| Há uma reserva que serve para todos | Valor padrão |

## Repassar sem perder

O terceiro caso da tabela é sutil. Uma função recebe um valor e deveria passá-lo adiante:

```ts repassar.ts
function calcular(peso: number, desconto?: number) {
  return peso * 3 - (desconto ?? 0)
}

function cotar(peso: number, desconto?: number) {
  return calcular(peso)
}

console.log(cotar(10, 5))
```

O resultado:

```text saída
30
```

O desconto foi **esquecido** no caminho: o certo era 25. Ninguém avisou, porque `calcular` aceita ser chamada sem ele. Se `calcular` usasse `desconto: number | undefined`, o erro apareceria na hora.

## Nos objetos

A mesma ideia vale para campos:

```ts campos.ts
type Aberto = { codigo: string; seguro?: number }
type Explicito = { codigo: string; seguro: number | undefined }

const a: Aberto = { codigo: 'A1' }
const b: Explicito = { codigo: 'B2' }
```

O resultado:

```text saída
campos.ts:5:7 - error TS2741: Property 'seguro' is missing in type '{ codigo: string; }' but required in type 'Explicito'.

5 const b: Explicito = { codigo: 'B2' }
        ~

  campos.ts:2:36 - 'seguro' is declared here.
    2 type Explicito = { codigo: string; seguro: number | undefined }
                                         ~~~~~~
```

Com a opção `exactOptionalPropertyTypes` ligada, a separação fica completa: o campo com `?` deixa de aceitar `undefined` escrito à mão.

> [!nao] null costuma ser mais claro
>
> Para "recuso de propósito", muita gente prefere `seguro: number | null`. Ler `enviar('A1', null)` diz "sem seguro" com mais firmeza do que `undefined`, que parece esquecimento.

> [!atencao] Não use a forma rígida em tudo
>
> Obrigar quem chama a escrever `undefined` em cinco posições irrita e não protege nada. Guarde-a para a decisão que realmente não pode ser esquecida.
