> [!definicao]
>
> Em um tipo mapeado, **`readonly`** e **`?`** podem ser **postos** ou **tirados** de todos os campos de uma vez. Para tirar, escreva um sinal de menos antes: **`-readonly`** e **`-?`**.

> [!analogia] O rolo de adesivos
>
> A Lia tem um rolo com adesivos "**não mexer**" e outro "**se houver**". Ela passa pela ficha e cola um em cada linha. E tem também um **raspador**: passa e tira o adesivo de todas. Uma passada só, em qualquer das direções.

```animacao
colar-e-raspar-adesivos-ts
```

## As quatro operações

```ts quatro.ts
interface Caixa {
  readonly codigo: string
  nota?: string
}

type Opcional<T> = { [K in keyof T]?: T[K] }
type Obrigatoria<T> = { [K in keyof T]-?: T[K] }
type Travada<T> = { readonly [K in keyof T]: T[K] }
type Solta<T> = { -readonly [K in keyof T]: T[K] }

type A = Opcional<Caixa>
//   ^?
type B = Obrigatoria<Caixa>
//   ^?
type C = Travada<Caixa>
//   ^?
type D = Solta<Caixa>
//   ^?
```

O resultado:

```text saída
type A = {
    readonly codigo?: string | undefined;
    nota?: string;
}
type B = {
    readonly codigo: string;
    nota: string;
}
type C = {
    readonly codigo: string;
    readonly nota?: string;
}
type D = {
    codigo: string;
    nota?: string;
}
```

Compare com o original. Cada máquina mexeu em **uma** marca e deixou a outra como estava.

| Escrita | Efeito | Já existe pronto? |
| --- | --- | --- |
| `[K in keyof T]?:` | Todos opcionais | `Partial<T>` |
| `[K in keyof T]-?:` | Todos obrigatórios | `Required<T>` |
| `readonly [K in keyof T]:` | Todos travados | `Readonly<T>` |
| `-readonly [K in keyof T]:` | Todos soltos | Não: escreva o seu |

## Um uso para o raspador

Montar um objeto aos poucos e entregá-lo travado no fim:

```ts montar.ts
interface Recibo {
  readonly codigo: string
  readonly total: number
}

type Mutavel<T> = { -readonly [K in keyof T]: T[K] }

function criarRecibo(codigo: string, valores: number[]): Recibo {
  const rascunho: Mutavel<Recibo> = { codigo, total: 0 }
  for (const valor of valores) rascunho.total += valor
  return rascunho
}

const recibo = criarRecibo('R1', [4, 9])
console.log(recibo)
recibo.total = 0
```

O resultado:

```text saída
montar.ts:16:8 - error TS2540: Cannot assign to 'total' because it is a read-only property.

16 recibo.total = 0
          ~~~~~
```

Dentro da função, o rascunho muda. Para quem recebe, está travado.

## O -? também tira o undefined

Tornar obrigatório retira o `undefined` que vinha com a interrogação:

```ts undefined.ts
interface Caixa {
  nota?: string
  cor: string | undefined
}

type Cheia = { [K in keyof Caixa]-?: Caixa[K] }
//   ^?
```

O resultado:

```text saída
type Cheia = {
    nota: string;
    cor: string | undefined;
}
```

A `cor`, que não tinha interrogação, continuou aceitando `undefined`: ele foi escrito de propósito.

## As marcas são copiadas

```ts copia.ts
interface Caixa {
  readonly codigo: string
  nota?: string
}

type EmTexto = { [K in keyof Caixa]: string }
//   ^?
type PorNome = { [K in 'codigo' | 'nota']: string }
//   ^?
```

O resultado:

```text saída
type EmTexto = {
    readonly codigo: string;
    nota?: string;
}
type PorNome = {
    codigo: string;
    nota: string;
}
```

Com `keyof`, as marcas vieram junto. Com uma lista de nomes escrita à mão, não: o conferente não sabe de onde eles saíram.

> [!atencao] Só a etiqueta muda
>
> `-readonly` não destrava um objeto congelado com `Object.freeze`. O tipo deixa escrever, e o programa falha ao rodar.
