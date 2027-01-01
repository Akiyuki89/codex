> [!definicao]
>
> Um **array** é uma lista. No TypeScript, a etiqueta diz o que **cada item** é: `string[]` é uma lista de textos, `number[]` é uma lista de números. Com **`readonly`** na frente, a lista vira só de leitura.

> [!analogia] A prateleira e a vitrine
>
> A prateleira "livros" aceita livros, quantos vierem. Se alguém tenta pôr um vaso, o conferente segura. Já a **vitrine** mostra os mesmos livros atrás de um vidro: dá para olhar, contar e anotar, mas não dá para tirar nem pôr. É o `readonly`.

```animacao
prateleira-e-vitrine-ts
```

## A etiqueta da lista

```ts listas.ts
const cidades: string[] = ['Recife', 'Natal']
const pesos: number[] = [2, 5.5]
const pedidos: { cliente: string; caixas: number }[] = [{ cliente: 'Lia', caixas: 3 }]

cidades.push('Olinda')
console.log(cidades.length, pesos[0], pedidos[0].cliente)
```

O resultado:

```text saída
3 2 Lia
```

Item errado não entra:

```ts errada.ts
const cidades: string[] = ['Recife']

cidades.push(42)
```

O resultado:

```text saída
errada.ts:3:14 - error TS2345: Argument of type 'number' is not assignable to parameter of type 'string'.

3 cidades.push(42)
               ~~
```

E, como o tipo do item é conhecido, tudo o que vem depois é conferido: em `cidades.map((c) => c.toUpperCase())`, o editor sabe que `c` é texto.

## Duas escritas, um significado

| Escrita | Comum quando |
| --- | --- |
| `string[]` | Quase sempre |
| `Array<string>` | O item é comprido, como `Array<'norte' \| 'sul'>` |

Cuidado com a união sem parênteses. `string | number[]` quer dizer "um texto, **ou** uma lista de números". Para uma lista mista, escreva `(string | number)[]`.

## Listas que ninguém mexe

Uma função que recebe uma lista pode, sem querer, estragar a de quem chamou. `sort` é o caso clássico, porque ordena **no lugar**:

```ts estraga.ts
function maisPesada(pesos: number[]) {
  return pesos.sort((a, b) => b - a)[0]
}

const pesos = [2, 9, 5]
console.log(maisPesada(pesos))
console.log('A ordem original foi embora:', pesos)
```

O resultado:

```text saída
9
A ordem original foi embora: [ 9, 5, 2 ]
```

Com `readonly`, o conferente impede:

```ts vitrine.ts
function maisPesada(pesos: readonly number[]) {
  return pesos.sort((a, b) => b - a)[0]
}
```

O resultado:

```text saída
vitrine.ts:2:16 - error TS2339: Property 'sort' does not exist on type 'readonly number[]'.

2   return pesos.sort((a, b) => b - a)[0]
                 ~~~~

vitrine.ts:2:22 - error TS7006: Parameter 'a' implicitly has an 'any' type.

2   return pesos.sort((a, b) => b - a)[0]
                       ~

vitrine.ts:2:25 - error TS7006: Parameter 'b' implicitly has an 'any' type.

2   return pesos.sort((a, b) => b - a)[0]
                          ~
```

`sort` nem existe em uma lista de leitura. Os outros dois avisos são consequência do primeiro. Use `toSorted`, que devolve uma **cópia** ordenada:

```ts certa.ts
function maisPesada(pesos: readonly number[]) {
  return pesos.toSorted((a, b) => b - a)[0]
}

const pesos = [2, 9, 5]
console.log(maisPesada(pesos), pesos)
```

O resultado:

```text saída
9 [ 2, 9, 5 ]
```

## Mão única

Uma lista comum pode ir para quem só vai ler. O contrário é recusado, porque quem recebe poderia mexer:

```ts mao-unica.ts
const fixas: readonly string[] = ['Recife', 'Natal']
const soltas: string[] = fixas
```

O resultado:

```text saída
mao-unica.ts:2:7 - error TS4104: The type 'readonly string[]' is 'readonly' and cannot be assigned to the mutable type 'string[]'.

2 const soltas: string[] = fixas
        ~~~~~~
```

Precisa mexer? Faça uma cópia: `const soltas = [...fixas]`.

> [!atencao] readonly só existe na conferência
>
> Com o programa rodando, a lista é um array comum. Um `as` ou um arquivo JavaScript consegue alterá-la. Para travar de verdade, use `Object.freeze`.
