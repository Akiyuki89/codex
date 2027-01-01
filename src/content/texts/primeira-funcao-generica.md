> [!definicao]
>
> Uma **função genérica** tem um **parâmetro de tipo**: um nome entre `<` e `>` que representa um tipo ainda não escolhido. Quem escolhe é cada chamada.

> [!analogia] O formulário com um campo em branco
>
> O Téo imprime um formulário: "Recebi uma fila de **_____** e devolvo um **_____**". Os dois espaços são para a **mesma** palavra. Hoje alguém escreve "parafuso" nos dois. Amanhã, "livro". Ninguém pode escrever "parafuso" no primeiro e "livro" no segundo.

```animacao
formulario-em-branco-ts
```

## Três passos

**De uma função comum a uma genérica**

```fluxo
Escreva para um tipo só | Faça funcionar com string
Troque o tipo por T | Em todos os lugares onde ele aparece
Declare o T | Entre sinais, antes dos parênteses
```

```ts passos.ts
function sortearTexto(fila: string[], posicao: number): string {
  return fila[posicao % fila.length] as string
}

function sortear<T>(fila: T[], posicao: number): T {
  return fila[posicao % fila.length] as T
}

console.log(sortearTexto(['A1', 'B2'], 3))
console.log(sortear([10, 20, 30], 4))
console.log(sortear([{ codigo: 'C3' }], 7).codigo)
```

O resultado:

```text saída
B2
20
C3
```

O `posicao` continua `number`. Só vira T o que **varia**.

## As formas de escrever

```ts formas.ts
function embrulhar<T>(item: T) {
  return { item }
}

const embrulhar2 = <T,>(item: T) => ({ item })

const galpao = {
  embrulhar3<T>(item: T) {
    return { item }
  },
}

console.log(embrulhar('vaso'), embrulhar2(4), galpao.embrulhar3(true))
```

O resultado:

```text saída
{ item: 'vaso' } { item: 4 } { item: true }
```

A vírgula em `<T,>` é opcional em arquivos `.ts`. Em `.tsx`, ela evita que o sinal seja lido como uma tag.

## Dentro da função, T é um mistério

Você não sabe quem é o T. Pode ser número, texto ou `null`. Por isso só é permitido o que vale para **qualquer** tipo:

```ts misterio.ts
function pesar<T>(item: T) {
  return item.peso
}
```

O resultado:

```text saída
misterio.ts:2:15 - error TS2339: Property 'peso' does not exist on type 'T'.

2   return item.peso
                ~~~~
```

Para usar `.peso`, é preciso **limitar** o T, com `extends`. É o assunto de outro artigo.

## Prometer T é prometer o T de quem chamou

```ts promete.ts
function primeiroOuVazio<T>(fila: T[]): T {
  return fila[0] ?? ''
}
```

O resultado:

```text saída
promete.ts:2:3 - error TS2322: Type '"" | NonNullable<T>' is not assignable to type 'T'.
  'T' could be instantiated with an arbitrary type which could be unrelated to '"" | NonNullable<T>'.

2   return fila[0] ?? ''
    ~~~~~~
```

A função promete devolver **o tipo de quem chamou**. Se a fila for de números, `''` seria mentira. A mensagem diz que T "poderia ser preenchido com um tipo qualquer", sem relação com o texto vazio. O conserto é receber o valor reserva como parâmetro:

```ts reserva.ts
function primeiroOu<T>(fila: T[], reserva: T): T {
  return fila[0] ?? reserva
}

console.log(primeiroOu(['A1'], 'nenhum'), primeiroOu([], 0))
```

O resultado:

```text saída
A1 0
```

## Nomes

| Nome | Costume |
| --- | --- |
| `T` | Um tipo qualquer |
| `K` e `V` | Chave e valor |
| `E` | Erro ou elemento |
| `TItem` ou `Item` | Quando há mais de um, ou para ficar claro |

> [!atencao] Um T usado uma vez só não liga nada
>
> Em `function contar<T>(fila: T[]): number`, o T não aparece na saída. `fila: unknown[]` diz o mesmo com menos símbolos.
