> [!definicao]
>
> **Desembrulhar** um tipo é ir de `Promise<Caixa>` para `Caixa`, ou de `Caixa[]` para `Caixa`. É o uso mais comum do `infer`, e para os dois casos mais frequentes já existe um atalho.

> [!analogia] Tirar do embrulho
>
> O presente chega em papel, e dentro há uma caixa. Você não quer saber do papel. Se vier **embrulhado duas vezes**, tira os dois. E, se vier **sem papel**, não há o que tirar: fica com ele do jeito que está. Um bom desembrulhador sabe lidar com os três.

```animacao
tirar-do-embrulho-ts
```

## Os atalhos

```ts atalhos.ts
async function buscarTodas() {
  return [{ codigo: 'A1', peso: 4 }]
}

type Lista = Awaited<ReturnType<typeof buscarTodas>>
//   ^?
type Caixa = Lista[number]
//   ^?

const pesar = (caixa: Caixa) => caixa.peso
console.log((await buscarTodas()).map(pesar))

export {}
```

O resultado:

```text saída
type Lista = {
    codigo: string;
    peso: number;
}[]
type Caixa = {
    codigo: string;
    peso: number;
}
[ 4 ]
```

Nenhuma interface foi escrita, e o tipo `Caixa` existe. Mudou a função, mudou o tipo.

## Fazendo o seu

```ts proprio.ts
type Desembrulhar<T> = T extends Promise<infer Dentro> ? Dentro : T

type A = Desembrulhar<Promise<number>>
//   ^?
type B = Desembrulhar<string>
//   ^?
type C = Desembrulhar<Promise<Promise<number>>>
//   ^?
```

O resultado:

```text saída
type A = number
type B = string
type C = Promise<number>
```

Repare no `: T` do fim. Sem embrulho, devolve o que veio, em vez de `never`. Mas, com **dois** embrulhos, tirou só um.

Para tirar todos, ele chama a si mesmo:

```ts todos.ts
type Tudo<T> = T extends Promise<infer Dentro> ? Tudo<Dentro> : T

type A = Tudo<Promise<Promise<Promise<number>>>>
//   ^?
type B = Awaited<Promise<Promise<Promise<number>>>>
//   ^?
```

O resultado:

```text saída
type A = number
type B = number
```

É o que o `Awaited` faz. Ele ainda trata objetos que **parecem** promessas, com um método `then`. Prefira o pronto.

## Outras embalagens

```ts outras.ts
interface Resposta<T> {
  status: number
  dados: T
}

type DadosDe<R> = R extends Resposta<infer D> ? D : never
type ItemDoSet<S> = S extends Set<infer I> ? I : never

type A = DadosDe<Resposta<{ codigo: string }>>
//   ^?
type B = ItemDoSet<Set<'norte' | 'sul'>>
//   ^?
```

O resultado:

```text saída
type A = {
    codigo: string;
}
type B = "norte" | "sul"
```

## Listas somente leitura

```ts leitura.ts
type ItemRuim<T> = T extends (infer I)[] ? I : never
type ItemBom<T> = T extends readonly (infer I)[] ? I : never

const zonas = ['norte', 'sul'] as const

type A = ItemRuim<typeof zonas>
//   ^?
type B = ItemBom<typeof zonas>
//   ^?
```

O resultado:

```text saída
type A = never
type B = "norte" | "sul"
```

Uma lista `readonly` **não cabe** em uma lista comum, e o primeiro respondeu `never`. Com `readonly` no molde, as duas combinam.

| Embalagem | Como tirar |
| --- | --- |
| `T[]` | `T[number]` |
| `Promise<T>` | `Awaited<...>` |
| `Set<T>`, `Map<K, V>`, tipos seus | `infer` |
| `T \| null` | `NonNullable<...>` |

> [!atencao] Dê nome ao que é importante
>
> Extrair tipos evita repetição, mas uma ideia central do sistema, como `Caixa`, merece uma interface com nome. Deixe a extração para o que vem de bibliotecas e de funções pequenas.
