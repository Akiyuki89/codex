> [!definicao]
>
> A mesma linha ganha tipos diferentes conforme a palavra que a começa. `const zona = 'norte'` tem o tipo `"norte"`, um valor só. `let zona = 'norte'` tem o tipo `string`, qualquer texto. Essa passagem do exato para o amplo se chama **alargamento** (em inglês, *widening*).

> [!analogia] Tinta e lápis
>
> No `const`, a etiqueta é escrita **a tinta**: "norte". Ninguém vai trocar, então o conferente anota o valor exato. No `let`, é **a lápis**. Amanhã pode ser outra região, e ele anota algo mais largo: "um texto".

```animacao
tinta-ou-lapis-ts
```

## Veja os dois

```ts zona.ts
const fixa = 'norte'
//    ^?
let muda = 'norte'
//  ^?
const limite = 30
//    ^?
let contagem = 30
//  ^?
```

O resultado:

```text saída
const fixa: "norte"
let muda: string
const limite: 30
let contagem: number
```

Faz sentido: uma `const` nunca será outra coisa.

## Onde isso vira problema

Uma função que só aceita três palavras:

```ts despacho.ts
function despachar(zona: 'norte' | 'sul' | 'leste') {
  console.log('Saindo para', zona)
}

const fixa = 'norte'
despachar(fixa)

let muda = 'norte'
despachar(muda)
```

O resultado:

```text saída
despacho.ts:9:11 - error TS2345: Argument of type 'string' is not assignable to parameter of type '"leste" | "norte" | "sul"'.

9 despachar(muda)
            ~~~~
```

A primeira chamada passa. A segunda não: `muda` é "um texto", e um texto pode ser qualquer coisa, até `'banana'`.

Duas saídas:

- Troque `let` por `const`, se o valor não muda.
- Diga quais valores cabem: `let muda: 'norte' | 'sul' | 'leste' = 'norte'`.

## A surpresa dos objetos

Um objeto em `const` **não** tem os campos exatos:

```ts objeto.ts
const rota = { zona: 'norte', km: 12 }
//    ^?

rota.zona = 'sul'
```

O resultado:

```text saída
const rota: {
    zona: string;
    km: number;
}
```

O `const` prende a **variável**, e não o que há dentro. Como `rota.zona` pode mudar na linha seguinte, o TypeScript alarga para `string`. Por isso `despachar(rota.zona)` também seria recusado.

O conserto mais curto é avisar que nada ali vai mudar, com `as const`:

```ts congelada.ts
const rota = { zona: 'norte', km: 12 } as const
//    ^?
```

O resultado:

```text saída
const rota: {
    readonly zona: 'norte';
    readonly km: 12;
}
```

## Resumo

| Escrita | Tipo |
| --- | --- |
| `const zona = 'norte'` | `"norte"` |
| `let zona = 'norte'` | `string` |
| `const r = { zona: 'norte' }` | `{ zona: string }` |
| `const r = { zona: 'norte' } as const` | `{ readonly zona: "norte" }` |

> [!atencao] Não resolva com as string
>
> Diante do erro, a tentação é forçar com `muda as 'norte'`. Isso cala o conferente mesmo quando o valor for outro. Prefira `const`, uma anotação ou `as const`.
