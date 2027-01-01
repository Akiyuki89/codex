> [!definicao]
>
> Quando o T de um tipo condicional é uma **união**, o conferente não pergunta à união inteira. Ele **distribui**: pergunta a **cada membro**, um por um, e junta as respostas.

> [!analogia] Um pacote por vez
>
> Chega ao desvio um **pacote com três volumes**. O desvio não pergunta "esse pacote cabe?". Ele **abre o pacote**, manda um volume por vez e, no fim, amarra de novo os que passaram. Se você quer que o pacote seja julgado **inteiro**, tem de **lacrar** antes de pôr na esteira.

```animacao
um-volume-por-vez-ts
```

## Vendo acontecer

```ts vendo.ts
type EmLista<T> = T extends unknown ? T[] : never

type A = EmLista<string | number>
//   ^?
```

O resultado:

```text saída
type A = string[] | number[]
```

Saiu "lista de textos **ou** lista de números", e não "lista misturada". O caminho foi este:

**Passo a passo**

```fluxo
Entra a união | string ou number
Separa em dois | EmLista de string e EmLista de number
Responde cada um | string[] e number[]
Junta | As duas respostas formam uma união nova
```

A pergunta `T extends unknown` parece inútil, porque tudo cabe em `unknown`. Ela está ali **só para abrir o pacote**.

## Lacrar o pacote

Ponha **colchetes** nos dois lados:

```ts lacrado.ts
type EmListaUnica<T> = [T] extends [unknown] ? T[] : never

type A = EmListaUnica<string | number>
//   ^?
```

O resultado:

```text saída
type A = (string | number)[]
```

`[T]` já não é o T sozinho: é uma tupla com ele dentro. Sem T sozinho, não há distribuição.

## Quando isso surpreende

"É tudo texto?" parece uma pergunta de sim ou não:

```ts surpresa.ts
type EhTexto<T> = T extends string ? true : false
type EhSoTexto<T> = [T] extends [string] ? true : false

type A = EhTexto<string | number>
//   ^?
type B = EhSoTexto<string | number>
//   ^?
type C = EhSoTexto<'norte' | 'sul'>
//   ^?
```

O resultado:

```text saída
type A = boolean
type B = false
type C = true
```

O primeiro respondeu `boolean`. Um membro disse `true`, o outro disse `false`, e `true | false` é `boolean`.

## O caso do never

`never` é a união **vazia**. Zero membros, zero perguntas, zero respostas:

```ts nunca.ts
type EhTexto<T> = T extends string ? true : false

type A = EhTexto<never>
//   ^?
```

O resultado:

```text saída
type A = never
```

Não saiu nem `true` nem `false`. Se o seu tipo devolve um `never` inexplicável, veja se não entrou um.

## As condições para distribuir

| Escrita | Distribui? |
| --- | --- |
| `T extends U ? X : Y`, com T vindo de um generic | Sim |
| `[T] extends [U] ? X : Y` | Não |
| `T[] extends U ? X : Y` | Não |
| `keyof T extends U ? X : Y` | Não |
| `string \| number extends U ? X : Y`, escrito direto | Não |

> [!atencao] boolean também é uma união
>
> `boolean` é `true | false`. Passado a um condicional, ele é distribuído: `EmLista<boolean>` vira `false[] | true[]`. Com colchetes, sai `boolean[]`.
