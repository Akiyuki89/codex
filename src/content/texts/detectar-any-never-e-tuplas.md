> [!definicao]
>
> Alguns tipos **bagunçam** a pergunta `T extends U`. O `any` responde "sim e não". O `never` nem responde. Para detectá-los, existem perguntas especiais, que você vai encontrar em bibliotecas e em testes de tipos.

> [!analogia] Detector de mentiroso
>
> Pergunte a uma pessoa comum "você é alto?", e ela responde sim ou não. O **any** responde "**sim e não**". O **never** não está na sala, e ninguém responde. Para achar o mentiroso, faça uma pergunta **absurda**: "zero é igual a um?". Quem disser **sim** se entregou.

```animacao
pergunta-absurda-ts
```

## O estrago

```ts estrago.ts
type EhTexto<T> = T extends string ? 'sim' : 'não'

type ComAny = EhTexto<any>
//   ^?
type ComNever = EhTexto<never>
//   ^?
type ComUnknown = EhTexto<unknown>
//   ^?
```

O resultado:

```text saída
type ComAny = "não" | "sim"
type ComNever = never
type ComUnknown = "não"
```

## Detectar never

`never` é uma união vazia, e a distribuição não tem a quem perguntar. Lacre com colchetes:

```ts nunca.ts
type EhNever<T> = [T] extends [never] ? true : false

type A = EhNever<never>
//   ^?
type B = EhNever<string>
//   ^?
type C = EhNever<any>
//   ^?
```

O resultado:

```text saída
type A = true
type B = false
type C = false
```

Só `never` cabe em `never`. Nem o `any`, que cabe em quase tudo, passa por aqui.

## Detectar any

```ts qualquer.ts
type EhAny<T> = 0 extends 1 & T ? true : false

type A = EhAny<any>
//   ^?
type B = EhAny<unknown>
//   ^?
type C = EhAny<number>
//   ^?
type D = EhAny<never>
//   ^?
```

O resultado:

```text saída
type A = true
type B = false
type C = false
type D = false
```

A conta, devagar:

**A pergunta absurda**

```fluxo
1 & T | Com um tipo comum, sobra no máximo o 1
0 cabe em 1? | Não. Resposta: false
Com T igual a any | 1 & any vira any
0 cabe em any? | Sim. Ele se entregou
```

## Detectar uma tupla

Uma lista tem um tamanho qualquer, `number`. Uma tupla tem um tamanho **exato**:

```ts tupla.ts
type EhTupla<T> = T extends readonly unknown[]
  ? number extends T['length']
    ? false
    : true
  : false

type A = EhTupla<[string, number]>
//   ^?
type B = EhTupla<string[]>
//   ^?
type C = EhTupla<string>
//   ^?
```

O resultado:

```text saída
type A = true
type B = false
type C = false
```

Repare na ordem: `number extends T['length']`, e não o contrário. Pergunta-se se o número **genérico** cabe no tamanho.

## São iguais?

Para testes de tipos, usa-se uma comparação mais rígida, que não se deixa enganar pelo `any`:

```ts iguais.ts
type Iguais<A, B> =
  (<T>() => T extends A ? 1 : 2) extends (<T>() => T extends B ? 1 : 2) ? true : false

type A = Iguais<string, string>
//   ^?
type B = Iguais<any, string>
//   ^?
type C = Iguais<{ a: 1 }, { readonly a: 1 }>
//   ^?
```

O resultado:

```text saída
type A = true
type B = false
type C = false
```

Não se preocupe em entender a fórmula: ela se apoia em um detalhe de como o conferente compara duas perguntas adiadas. O Vitest e outras ferramentas já oferecem uma comparação pronta.

## Onde você vai usar

| Lugar | Por quê |
| --- | --- |
| Testes de tipos | Garantir que uma função não devolve `any` |
| Autores de bibliotecas | Tratar `any` e `never` sem quebrar |
| Seu código do dia a dia | Quase nunca |

Há uma regra do typescript-eslint, `no-unsafe-assignment`, que caça `any` no código comum sem você escrever nada disso.

> [!atencao] Truque exige comentário
>
> `0 extends 1 & T` não diz nada a quem lê. Dê um nome claro ao tipo e deixe uma linha explicando.
