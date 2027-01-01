> [!definicao]
>
> Os **utility types** são tipos genéricos que **já vêm prontos**. Esta página lista todos, com um exemplo de cada, para consultar.

> [!analogia] O painel de ferramentas
>
> Na parede da oficina, cada ferramenta tem a **silhueta** desenhada. Você olha o painel, reconhece o formato e pega. Não é preciso lembrar do nome.

## O ponto de partida

Os exemplos usam esta caixa:

```ts
interface Caixa {
  codigo: string
  peso: number
  nota?: string
}
```

## Campos de um objeto

| Escreva | Sai |
| --- | --- |
| [`Partial<Caixa>`](/conceitos/partial-e-required) | `{ codigo?: string; peso?: number; nota?: string }` |
| [`Required<Caixa>`](/conceitos/partial-e-required) | `{ codigo: string; peso: number; nota: string }` |
| [`Readonly<Caixa>`](/conceitos/readonly-utilitario) | Os mesmos campos, todos `readonly` |
| [`Pick<Caixa, 'codigo' \| 'peso'>`](/conceitos/pick-e-omit) | `{ codigo: string; peso: number }` |
| [`Omit<Caixa, 'nota'>`](/conceitos/pick-e-omit) | `{ codigo: string; peso: number }` |
| [`Record<'norte' \| 'sul', number>`](/conceitos/record) | `{ norte: number; sul: number }` |

A conferência de três deles, feita pelo editor:

```text saída
type Partial_ = {
    codigo?: string | undefined;
    peso?: number | undefined;
    nota?: string;
}
type Required_ = {
    codigo: string;
    peso: number;
    nota: string;
}
type Pick_ = {
    codigo: string;
    peso: number;
}
```

## Membros de uma união

```ts unioes.ts
type Zona = 'norte' | 'sul' | 'leste'

type A = Exclude<Zona, 'leste'>
//   ^?
type B = Extract<Zona, 'sul' | 'oeste'>
//   ^?
type C = NonNullable<string | null | undefined>
//   ^?
```

O resultado:

```text saída
type A = "norte" | "sul"
type B = "sul"
type C = string
```

Mais em [Exclude, Extract e NonNullable](/conceitos/exclude-extract-e-nonnullable).

## Funções

```ts funcoes.ts
async function pesar(codigo: string, exato?: boolean) {
  return codigo.length
}

type A = Parameters<typeof pesar>
//   ^?
type B = ReturnType<typeof pesar>
//   ^?
type C = Awaited<ReturnType<typeof pesar>>
//   ^?
```

O resultado:

```text saída
type A = [codigo: string, exato?: boolean | undefined]
type B = Promise<number>
type C = number
```

Mais em [ReturnType, Parameters e Awaited](/conceitos/returntype-parameters-e-awaited).

## Classes e this

| Escreva | Sai |
| --- | --- |
| `InstanceType<typeof Caixa>` | O objeto que `new Caixa()` cria |
| `ConstructorParameters<typeof Caixa>` | O que o construtor pede |
| `ThisParameterType<typeof f>` | O `this` que a função exige |
| `OmitThisParameter<typeof f>` | A função sem essa exigência |
| `ThisType<T>` | Marca quem é o `this` de um objeto |

Mais em [InstanceType, ConstructorParameters e ThisType](/conceitos/instancetype-e-thistype).

## Textos

```ts textos.ts
type A = Uppercase<'norte'>
//   ^?
type B = Lowercase<'NORTE'>
//   ^?
type C = Capitalize<'peso'>
//   ^?
type D = Uncapitalize<'Peso'>
//   ^?
```

O resultado:

```text saída
type A = "NORTE"
type B = "norte"
type C = "Peso"
type D = "peso"
```

## Inferência

[`NoInfer<T>`](/conceitos/noinfer) é o próprio T, mas sem direito a palpite: o tipo é descoberto pelos outros argumentos.

## Combinações prontas

```ts combina.ts
interface Caixa {
  codigo: string
  peso: number
  nota?: string
}

type Mudanca = Pick<Caixa, 'codigo'> & Partial<Omit<Caixa, 'codigo'>>
type ComNota = Caixa & Required<Pick<Caixa, 'nota'>>
type NomeDeCampo = Exclude<keyof Caixa, 'codigo'>
type Erros = Partial<Record<keyof Caixa, string>>
type Mutavel<T> = { -readonly [K in keyof T]: T[K] }
type ValorDe<T> = T[keyof T]

const mudanca: Mudanca = { codigo: 'A1', peso: 9 }
const erros: Erros = { peso: 'precisa ser positivo' }
console.log(mudanca, erros)
```

O resultado:

```text saída
{ codigo: 'A1', peso: 9 } { peso: 'precisa ser positivo' }
```

| Quero | Use |
| --- | --- |
| Mudar só parte de um objeto | `Mudanca` |
| Garantir que um opcional veio | `ComNota` |
| Uma mensagem por campo | `Erros` |
| Tirar o `readonly` | `Mutavel<T>`, que não vem pronto |
| A união dos tipos dos campos | `ValorDe<T>`, que não vem pronto |

## Não existem prontos

Muita gente procura, e eles **não vêm** com o TypeScript: `DeepPartial`, `DeepReadonly`, `Mutable`, `Prettify`, `ValueOf`. Faça o seu, em uma ou duas linhas, ou use a biblioteca `type-fest`.

> [!atencao] Omit aceita nome errado
>
> `Omit<Caixa, 'pesso'>` não reclama e não tira nada. Já o `Pick` confere. Na dúvida, prefira o `Pick`.
