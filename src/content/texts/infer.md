> [!definicao]
>
> **`infer X`** é um **buraco com nome** dentro de um tipo condicional. Você descreve um molde e deixa uma parte em aberto: "é uma lista **de alguma coisa**? Então chame essa coisa de X e me devolva".

> [!analogia] O molde com um furo
>
> A Lia tem um molde de cartolina no formato de uma caixa, com um **furo** no lugar da etiqueta. Ela encosta o molde na caixa. Se o contorno combina, o que aparece **pelo furo** é o que ela queria saber. Se não combina, não lê nada.

```animacao
molde-com-furo-ts
```

## O furo no molde

```ts furo.ts
type ItemDe<T> = T extends (infer Item)[] ? Item : never

type A = ItemDe<string[]>
//   ^?
type B = ItemDe<{ codigo: string }[]>
//   ^?
type C = ItemDe<number>
//   ^?
```

O resultado:

```text saída
type A = string
type B = {
    codigo: string;
}
type C = never
```

Leia devagar:

| Pedaço | Diz |
| --- | --- |
| `T extends ...[]` | T é uma lista? |
| `(infer Item)` | De quê? Chame de `Item` |
| `? Item` | Se for, responda `Item` |
| `: never` | Se não for, nada |

O nome `Item` é você quem escolhe. Ele só existe no ramo do **sim**.

## O mesmo sem infer

Para listas, daria para escrever `T[number]`. O `infer` faz falta quando **não há** um jeito direto de chegar ao pedaço. Uma função, por exemplo, não tem um "campo" com o retorno:

```ts retorno.ts
type Retorno<F> = F extends (...args: never[]) => infer Saida ? Saida : never
type PrimeiroArg<F> = F extends (primeiro: infer P, ...resto: never[]) => unknown ? P : never

function etiquetar(codigo: string, peso: number) {
  return { texto: `${codigo}/${peso}` }
}

type A = Retorno<typeof etiquetar>
//   ^?
type B = PrimeiroArg<typeof etiquetar>
//   ^?
```

O resultado:

```text saída
type A = {
    texto: string;
}
type B = string
```

Você acabou de escrever o `ReturnType`.

## Vários furos

```ts varios.ts
type Partes<T> = T extends Map<infer Chave, infer Valor> ? { chave: Chave; valor: Valor } : never

type A = Partes<Map<string, number>>
//   ^?

type Pontas<T> = T extends [infer Primeiro, ...unknown[], infer Ultimo] ? [Primeiro, Ultimo] : never

type B = Pontas<[string, boolean, number]>
//   ^?
```

O resultado:

```text saída
type A = {
    chave: string;
    valor: number;
}
type B = [string, number]
```

## O mesmo nome em dois furos

Se o nome se repete, o conferente **junta** o que achou:

```ts juntar.ts
type Valores<T> = T extends { a: infer V; b: infer V } ? V : never

type A = Valores<{ a: string; b: number }>
//   ^?
```

O resultado:

```text saída
type A = string | number
```

## Só ali

Fora do lugar certo, `infer` não funciona:

```ts fora.ts
type Errado<T> = (infer Item)[]
```

O resultado:

```text saída
fora.ts:1:19 - error TS1338: 'infer' declarations are only permitted in the 'extends' clause of a conditional type.

1 type Errado<T> = (infer Item)[]
                    ~~~~~~~~~~
```

## Quando pensar nele

```ramos
Quero um pedaço de um tipo
É um campo de objeto -> T['campo']
É o item de uma lista -> T[number]
É o retorno ou os argumentos -> ReturnType e Parameters, que já existem
Está no meio de outra forma -> infer
```

> [!atencao] O never silencioso
>
> Se o molde não combinar, a resposta é `never`, sem aviso. Ao testar um tipo com `infer`, confira também um caso que **não** deveria combinar.
