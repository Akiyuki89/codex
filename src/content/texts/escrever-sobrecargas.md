> [!definicao]
>
> Uma função com sobrecarga tem duas partes. As **assinaturas de sobrecarga** são as linhas sem corpo, que quem chama enxerga. A **implementação** é a última, com o corpo, e a assinatura dela fica **escondida**.

> [!analogia] As placas e a porta dos funcionários
>
> Na frente do balcão estão as placas para o público. Atrás há a **porta dos funcionários**, larga o bastante para tudo o que as placas prometem. O cliente lê as placas de cima para baixo e para na **primeira** que serve. Ele nunca entra pela porta de trás, mesmo que ela esteja aberta.

```animacao
placas-de-cima-para-baixo-ts
```

## A estrutura

```ts data.ts
function criarData(ano: number, mes: number, dia: number): Date
function criarData(texto: string): Date
function criarData(a: number | string, mes?: number, dia?: number): Date {
  if (typeof a === 'string') return new Date(a + 'T12:00:00Z')

  return new Date(Date.UTC(a, (mes ?? 1) - 1, dia ?? 1, 12))
}

console.log(criarData(2027, 3, 8).toISOString().slice(0, 10))
console.log(criarData('2027-03-08').toISOString().slice(0, 10))
```

O resultado:

```text saída
2027-03-08
2027-03-08
```

A implementação aceita a **soma** de todas as placas: por isso `number | string` e os `?`.

## A porta de trás é invisível

Pela implementação, `criarData(2027, 3)` caberia: `dia` é opcional ali. Mas nenhuma placa anuncia isso:

```ts invisivel.ts
function criarData(ano: number, mes: number, dia: number): Date
function criarData(texto: string): Date
function criarData(a: number | string, mes?: number, dia?: number): Date {
  return new Date()
}

criarData(2027, 3)
```

O resultado:

```text saída
invisivel.ts:7:1 - error TS2575: No overload expects 2 arguments, but overloads do exist that expect either 1 or 3 arguments.

7 criarData(2027, 3)
  ~~~~~~~~~
```

A mensagem diz que nenhuma forma aceita 2 argumentos: uma pede 1, a outra pede 3.

## Implementação estreita demais

Se a porta de trás não comporta uma das placas, o erro é este:

```ts estreita.ts
function medir(lista: string[]): number
function medir(texto: string): number
function medir(entrada: string): number {
  return entrada.length
}
```

O resultado:

```text saída
estreita.ts:1:10 - error TS2394: This overload signature is not compatible with its implementation signature.

1 function medir(lista: string[]): number
           ~~~~~

  estreita.ts:3:10 - The implementation signature is declared here.
    3 function medir(entrada: string): number {
               ~~~~~
```

Alargue a implementação para `string | string[]`.

## A ordem decide

O TypeScript usa a **primeira** placa que serve. Uma larga demais na frente esconde as outras:

```ts ordem.ts
function ler(valor: unknown): unknown
function ler(valor: string): number
function ler(valor: unknown): unknown {
  return typeof valor === 'string' ? valor.length : valor
}

const r = ler('livros')
//    ^?
```

O resultado:

```text saída
const r: unknown
```

Deveria ser `number`. Inverta: a mais **específica** primeiro, a mais larga por último.

## O corpo não é conferido contra cada placa

Este é o ponto fraco. O conferente só exige que o corpo seja compatível **no geral**:

```ts mentira.ts
function buscar(codigo: string): string
function buscar(codigo: string[]): string[]
function buscar(codigo: string | string[]): string | string[] {
  return Array.isArray(codigo) ? codigo[0] : [codigo]
}

const nome = buscar('A1')
//    ^?
console.log(nome)
```

O resultado:

```text saída
const nome: string
[ 'A1' ]
```

A placa prometeu um texto, e saiu uma lista. O `if` está trocado, e ninguém avisou. Escreva um **teste** para cada placa.

| Regra | Por quê |
| --- | --- |
| Específica antes da larga | A primeira que serve ganha |
| Placas juntas, sem nada no meio | O TypeScript exige |
| Implementação cobre todas | Senão dá TS2394 |
| Um teste por placa | O corpo não é conferido |

> [!nao] Em classes e interfaces
>
> Métodos também aceitam sobrecarga. Em uma `interface`, só se escrevem as assinaturas, uma por linha. Na classe, elas vêm antes do método com corpo.

> [!atencao] Erro "No overload matches this call"
>
> Com muitas placas, a mensagem mostra o motivo de cada recusa. Ache primeiro a placa que você **queria** usar e leia só aquela parte.
