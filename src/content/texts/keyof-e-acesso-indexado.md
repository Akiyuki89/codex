> [!definicao]
>
> **`keyof Caixa`** devolve os **nomes** dos campos de um tipo, como uma união de textos. **`Caixa['peso']`**, o **acesso indexado**, devolve o **tipo** de um campo. São duas perguntas que se fazem a um tipo.

> [!analogia] O índice e a gaveta
>
> Um armário tem um **índice** colado na porta: "parafusos, pregos, chaves". Isso é o `keyof`. Com um nome do índice, você abre **aquela gaveta** e vê o que há dentro. Isso é o `['parafusos']`. Pedir uma gaveta que não está no índice não leva a lugar nenhum.

```animacao
indice-e-gaveta-ts
```

## As duas perguntas

```ts perguntas.ts
interface Caixa {
  codigo: string
  peso: number
  frete: { valor: number; prazo: string }
}

type Nomes = keyof Caixa
//   ^?
type Peso = Caixa['peso']
//   ^?
type Prazo = Caixa['frete']['prazo']
//   ^?
type Dois = Caixa['codigo' | 'peso']
//   ^?
type Tudo = Caixa[keyof Caixa]
//   ^?

const campo: Nomes = 'altura'
```

O resultado:

```text saída
type Nomes = keyof Caixa
type Peso = number
type Prazo = string
type Dois = string | number
type Tudo = string | number | {
    valor: number;
    prazo: string;
}
perguntas.ts:18:7 - error TS2322: Type '"altura"' is not assignable to type 'keyof Caixa'.

18 const campo: Nomes = 'altura'
         ~~~~~
```

O editor repete `keyof Caixa` em vez de abrir a lista, mas o sentido é `'codigo' | 'peso' | 'frete'`. Por isso `'altura'` foi recusado.

Os colchetes aceitam uma união de nomes e devolvem a união dos tipos.

Atenção: com tipos, é sempre colchete. `Caixa.peso` não existe no mundo dos tipos.

## A dupla mais usada

Uma função que lê **qualquer** campo e devolve o tipo **daquele** campo:

```ts ler.ts
function ler<T, K extends keyof T>(objeto: T, campo: K): T[K] {
  return objeto[campo]
}

const caixa = { codigo: 'A1', peso: 4, urgente: true }

const peso = ler(caixa, 'peso')
//    ^?
const urgente = ler(caixa, 'urgente')
//    ^?
console.log(peso, urgente)
```

O resultado:

```text saída
const peso: number
const urgente: boolean
4 true
```

Leia: "K é um dos nomes de T, e devolvo o tipo do campo K de T".

E para **gravar**, o valor precisa combinar com o campo:

```ts gravar.ts
function gravar<T, K extends keyof T>(objeto: T, campo: K, valor: T[K]) {
  objeto[campo] = valor
}

const caixa = { codigo: 'A1', peso: 4 }

gravar(caixa, 'peso', 9)
gravar(caixa, 'peso', 'nove')
```

O resultado:

```text saída
gravar.ts:8:23 - error TS2345: Argument of type 'string' is not assignable to parameter of type 'number'.

8 gravar(caixa, 'peso', 'nove')
                        ~~~~~~
```

## Ordenar por um campo

```ts ordenar.ts
function ordenarPor<T, K extends keyof T>(itens: T[], campo: K) {
  return itens.toSorted((a, b) => (a[campo] < b[campo] ? -1 : 1))
}

const caixas = [
  { codigo: 'B2', peso: 9 },
  { codigo: 'A1', peso: 40 },
]

console.log(ordenarPor(caixas, 'codigo').map((caixa) => caixa.codigo))
console.log(ordenarPor(caixas, 'peso').map((caixa) => caixa.codigo))
```

O resultado:

```text saída
[ 'A1', 'B2' ]
[ 'B2', 'A1' ]
```

## Em listas e tuplas

| Escrita | Devolve |
| --- | --- |
| `string[][number]` | O tipo do item: `string` |
| `[string, number][1]` | O tipo da segunda posição: `number` |
| `Lista['length']` | O tipo do tamanho |

```ts lista.ts
type Resposta = { itens: { codigo: string; peso: number }[] }

type Item = Resposta['itens'][number]
//   ^?
```

O resultado:

```text saída
type Item = {
    codigo: string;
    peso: number;
}
```

Isto é muito útil quando uma biblioteca exporta só o tipo grande, e você precisa do pedaço.

## keyof em um fichário

```ts fichario.ts
type Estoque = { [codigo: string]: number }

type Nomes = keyof Estoque
//   ^?
```

O resultado:

```text saída
type Nomes = string | number
```

Sai `string | number` porque, em JavaScript, `estoque[1]` e `estoque['1']` são o mesmo campo.

> [!atencao] Object.keys não devolve keyof
>
> Com o programa rodando, o objeto pode ter **mais** campos do que o tipo diz. Por isso `Object.keys(caixa)` é `string[]`. Não é esquecimento: é prudência.
