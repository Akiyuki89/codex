> [!definicao]
>
> **`Readonly<Caixa>`** é uma `Caixa` em que nenhum campo pode ser trocado. Para listas, a forma é **`readonly string[]`**, e há também `ReadonlyMap` e `ReadonlySet`.

> [!analogia] Pode olhar, não pode tocar
>
> No museu, a placa diz "**não toque**". A peça é a mesma. Quem tem a **chave da vitrine**, o dono, ainda pode mexer. A placa vale para quem está do lado de cá. Uma vitrine de vidro de verdade seria outra coisa: o `Object.freeze`.

```animacao
nao-toque-na-vitrine-ts
```

## Travar os campos

```ts travar.ts
interface Caixa {
  codigo: string
  peso: number
}

const padrao: Readonly<Caixa> = { codigo: 'A0', peso: 1 }

padrao.peso = 9
```

O resultado:

```text saída
travar.ts:8:8 - error TS2540: Cannot assign to 'peso' because it is a read-only property.

8 padrao.peso = 9
         ~~~~
```

## Prometer que não vai mexer

Este é o uso mais valioso. Quem chama a função fica tranquilo:

```ts prometer.ts
function maisPesado(pesos: readonly number[]) {
  return pesos.sort((a, b) => b - a)[0]
}
```

O resultado:

```text saída
prometer.ts:2:16 - error TS2339: Property 'sort' does not exist on type 'readonly number[]'.

2   return pesos.sort((a, b) => b - a)[0]
                 ~~~~

prometer.ts:2:22 - error TS7006: Parameter 'a' implicitly has an 'any' type.

2   return pesos.sort((a, b) => b - a)[0]
                       ~

prometer.ts:2:25 - error TS7006: Parameter 'b' implicitly has an 'any' type.

2   return pesos.sort((a, b) => b - a)[0]
                          ~
```

O `sort` **mudaria** a lista de quem chamou. O conferente pegou o descuido. O certo é `toSorted`, que devolve uma cópia:

```ts certo.ts
function maisPesado(pesos: readonly number[]) {
  return pesos.toSorted((a, b) => b - a)[0]
}

const pesos = [4, 9, 2]
console.log(maisPesado(pesos), pesos)
```

O resultado:

```text saída
9 [ 4, 9, 2 ]
```

Uma lista comum **entra** onde se pede uma somente leitura. O contrário não vale:

```ts contrario.ts
const fixos: readonly number[] = [4, 9]
const soltos: number[] = fixos
```

O resultado:

```text saída
contrario.ts:2:7 - error TS4104: The type 'readonly number[]' is 'readonly' and cannot be assigned to the mutable type 'number[]'.

2 const soltos: number[] = fixos
        ~~~~~~
```

Por isso, peça `readonly` nos seus parâmetros: a função passa a aceitar os dois tipos de lista.

## A placa não é a vitrine

```ts placa.ts
interface Caixa {
  peso: number
}

const original: Caixa = { peso: 4 }
const vista: Readonly<Caixa> = original

original.peso = 99
console.log(vista.peso)

const congelada = Object.freeze({ peso: 4 })
//    ^?
try {
  ;(congelada as Caixa).peso = 99
} catch (erro) {
  console.log((erro as Error).message)
}

export {}
```

O resultado:

```text saída
const congelada: Readonly<{
    peso: 4;
}>
99
Cannot assign to read only property 'peso' of object '#<Object>'
```

`vista` mudou, porque é o **mesmo** objeto. Já o `Object.freeze` travou de verdade, e ainda devolveu o tipo `Readonly`.

| | `Readonly<T>` | `Object.freeze` | `as const` |
| --- | --- | --- | --- |
| Age | Na conferência | Com o programa rodando | Na conferência |
| Alcança | O primeiro nível | O primeiro nível | Todos os níveis |
| Guarda os valores exatos | Não | Só dos literais diretos | Sim |
| Custa ao rodar | Nada | Pouco | Nada |

## Onde usar

```ramos
Vale marcar readonly?
Parâmetro que é lista ou objeto -> Sim, quase sempre
Estado compartilhado por várias partes -> Sim
Tabela fixa no código -> as const resolve melhor
Variável local de três linhas -> Não precisa
```

> [!atencao] readonly some em uma atribuição
>
> O conferente deixa passar um `Readonly<Caixa>` para uma variável do tipo `Caixa`, sem aviso. Com objetos, ele não compara essa marca. Com listas, compara.
