> [!definicao]
>
> **`Exclude<U, X>`** tira da união o que couber em X. **`Extract<U, X>`** fica **só** com o que couber. **`NonNullable<U>`** tira `null` e `undefined`. Os três já vêm prontos.

> [!analogia] Separar a correspondência
>
> A Lia recebe um maço de envelopes. "**Tire** os de propaganda": Exclude. "**Separe só** as contas": Extract. "Jogue fora os **vazios**": NonNullable. O maço original continua na mesa: cada pedido produz um maço novo.

```animacao
separar-correspondencia-ts
```

## Os três

```ts tres.ts
type Estado = 'aberto' | 'pago' | 'enviado' | 'cancelado'

type Ativo = Exclude<Estado, 'cancelado' | 'enviado'>
//   ^?
type Final = Extract<Estado, 'cancelado' | 'enviado' | 'perdido'>
//   ^?

type Nota = string | null | undefined
type NotaCerta = NonNullable<Nota>
//   ^?
```

O resultado:

```text saída
type Ativo = "aberto" | "pago"
type Final = "cancelado" | "enviado"
type NotaCerta = string
```

No `Extract`, `'perdido'` não fazia parte da união e foi ignorado.

## Uma função que recusa certos casos

```ts recusa.ts
type Estado = 'aberto' | 'pago' | 'enviado'

function cancelar(codigo: string, estado: Exclude<Estado, 'enviado'>) {
  return `${codigo} cancelado (estava ${estado})`
}

console.log(cancelar('P1', 'pago'))
cancelar('P2', 'enviado')
```

O resultado:

```text saída
recusa.ts:8:16 - error TS2345: Argument of type '"enviado"' is not assignable to parameter of type '"aberto" | "pago"'.

8 cancelar('P2', 'enviado')
                 ~~~~~~~~~
```

Se criarem um estado novo, ele é **aceito** por padrão. Se isso for perigoso, escreva a lista do que pode, em vez do que não pode.

## NonNullable com campos

Útil quando um campo é opcional e você já passou da conferência:

```ts campo.ts
interface Caixa {
  codigo: string
  nota?: { numero: string; valor: number } | null
}

type Nota = NonNullable<Caixa['nota']>
//   ^?

function imprimir(nota: Nota) {
  return `${nota.numero}: R$ ${nota.valor}`
}

const caixa: Caixa = { codigo: 'A1', nota: { numero: 'N-7', valor: 90 } }
console.log(caixa.nota ? imprimir(caixa.nota) : 'sem nota')
```

O resultado:

```text saída
type Nota = {
    numero: string;
    valor: number;
}
N-7: R$ 90
```

Foi preciso tirar o `null` **e** o `undefined` da interrogação, e um tipo só fez os dois.

## Com as chaves de um objeto

Uma combinação frequente: "todos os campos, menos estes", como **nomes**:

```ts chaves.ts
interface Caixa {
  codigo: string
  peso: number
  zona: string
}

type Editavel = Exclude<keyof Caixa, 'codigo'>
//   ^?

function mudar<K extends Editavel>(caixa: Caixa, campo: K, valor: Caixa[K]) {
  return { ...caixa, [campo]: valor }
}

console.log(mudar({ codigo: 'A1', peso: 4, zona: 'sul' }, 'peso', 9))
```

O resultado:

```text saída
type Editavel = "peso" | "zona"
{ codigo: 'A1', peso: 9, zona: 'sul' }
```

O próprio `Omit` é feito assim: um `Pick` com as chaves que sobraram de um `Exclude`.

| Quero tirar | De | Use |
| --- | --- | --- |
| `'sul'` | `'norte' \| 'sul'` | `Exclude` |
| `null` e `undefined` | `string \| null` | `NonNullable` |
| O campo `peso` | `{ codigo, peso }` | `Omit` |
| O nome `'peso'` | `keyof Caixa` | `Exclude` |

> [!atencao] NonNullable não confere o valor
>
> Ele só muda a etiqueta. Se o valor ainda pode ser `null`, é o seu `if` que prova o contrário, e não o tipo.
