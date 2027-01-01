> [!definicao]
>
> Um **tipo condicional** é um `if` no mundo dos tipos: **`T extends U ? X : Y`**. Ele pergunta "**T cabe em U?**". Cabendo, o resultado é `X`. Não cabendo, é `Y`.

> [!analogia] O desvio da esteira
>
> Há um **desvio** na esteira do Téo. Diante dele, um gabarito pergunta: "cabe aqui?". Se cabe, a caixa segue pela esquerda. Se não, pela direita. O desvio não mexe na caixa. Só decide **por onde** ela vai.

```animacao
desvio-da-esteira-ts
```

## A pergunta

```ts pergunta.ts
type EhTexto<T> = T extends string ? 'sim' : 'não'

type A = EhTexto<'galpão'>
//   ^?
type B = EhTexto<42>
//   ^?
```

O resultado:

```text saída
type A = "sim"
type B = "não"
```

A escrita é a do operador `? :` do JavaScript. Mas aqui a pergunta é **sempre** `extends`, e ela é feita pelo conferente, nunca com o programa rodando.

| | `? :` no código | `? :` no tipo |
| --- | --- | --- |
| Pergunta | Qualquer expressão | `T extends U` |
| Responde com | Um valor | Um tipo |
| Quando | Com o programa rodando | Na conferência |

## Para que serve

Uma função que devolve coisas diferentes conforme a entrada:

```ts serve.ts
type Saida<T> = T extends string ? { codigo: string } : { codigo: string }[]

function buscar<T extends string | string[]>(pedido: T): Saida<T> {
  const montar = (codigo: string) => ({ codigo })
  const resposta = typeof pedido === 'string' ? montar(pedido) : pedido.map(montar)
  return resposta as Saida<T>
}

const uma = buscar('A1')
//    ^?
const varias = buscar(['A1', 'B2'])
//    ^?
console.log(uma.codigo, varias.length)
```

O resultado:

```text saída
const uma: {
    codigo: string;
}
const varias: {
    codigo: string;
}[]
A1 2
```

Quem chama ganha o tipo exato. Dentro da função, porém, foi preciso um `as`: o conferente não consegue provar que cada ramo devolve o certo. Com **poucos** casos, uma **sobrecarga** é mais clara.

## Perguntas em sequência

```ts sequencia.ts
type Nome<T> = T extends string
  ? 'texto'
  : T extends number
    ? 'número'
    : T extends readonly unknown[]
      ? 'lista'
      : 'outro'

type A = Nome<'a'>
//   ^?
type B = Nome<4[]>
//   ^?
type C = Nome<Date>
//   ^?
```

O resultado:

```text saída
type A = "texto"
type B = "lista"
type C = "outro"
```

A primeira que couber vence. Ponha as mais **específicas** antes.

## Perguntar sobre o formato

"Tem um campo `codigo`? Então me dê o tipo dele":

```ts formato.ts
type CodigoDe<T> = T extends { codigo: unknown } ? T['codigo'] : never

type A = CodigoDe<{ codigo: number; peso: number }>
//   ^?
type B = CodigoDe<{ peso: number }>
//   ^?
```

O resultado:

```text saída
type A = number
type B = never
```

No ramo do "sim", o conferente já sabe que o campo existe, e por isso `T['codigo']` é aceito.

## Dentro de uma função genérica, ele espera

Enquanto T não é conhecido, a pergunta **não tem resposta**:

```ts espera.ts
type Dobro<T> = T extends number ? number : never

function dobrar<T extends number>(peso: T): Dobro<T> {
  return peso * 2
}
```

O resultado:

```text saída
espera.ts:4:3 - error TS2322: Type 'number' is not assignable to type 'Dobro<T>'.

4   return peso * 2
    ~~~~~~
```

O conferente adia a decisão, e nada cabe em uma pergunta sem resposta. Por isso o `as` apareceu lá em cima.

> [!atencao] Pense antes de usar
>
> Condicionais são a ferramenta favorita de quem acabou de aprender e a mais difícil de ler depois. Antes, veja se uma união, uma sobrecarga ou duas funções resolvem.
