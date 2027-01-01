> [!definicao]
>
> Um parâmetro de tipo pode ter um **valor padrão**: `interface Evento<Dados = null>`. Quem não preencher fica com o padrão. É a mesma ideia do valor padrão em uma função, só que para tipos.

> [!analogia] "O de sempre"
>
> No balcão da padaria, quem não diz nada leva **o de sempre**: pão francês. Quem quer outro, pede. O padeiro não precisa perguntar a cada cliente, e quem tem um gosto diferente continua sendo atendido.

```animacao
leva-o-padrao-ts
```

## Com e sem preencher

```ts evento.ts
interface Evento<Dados = null> {
  nome: string
  dados: Dados
}

const abriu: Evento = { nome: 'abriu', dados: null }
const chegou: Evento<{ codigo: string }> = { nome: 'chegou', dados: { codigo: 'A1' } }

console.log(abriu.nome, chegou.dados.codigo)
```

O resultado:

```text saída
abriu A1
```

Sem o padrão, escrever só `Evento` seria erro.

## Padrão com limite

Os dois se combinam. O padrão precisa **caber** no limite:

```ts limite.ts
interface ComCodigo {
  codigo: string
}

interface Lista<T extends ComCodigo = ComCodigo> {
  itens: T[]
}

interface Errada<T extends ComCodigo = number> {
  itens: T[]
}
```

O resultado:

```text saída
limite.ts:9:40 - error TS2344: Type 'number' does not satisfy the constraint 'ComCodigo'.

9 interface Errada<T extends ComCodigo = number> {
                                         ~~~~~~
```

## A ordem

```ts ordem.ts
type Par<A = string, B> = [A, B]
```

O resultado:

```text saída
ordem.ts:1:22 - error TS2706: Required type parameters may not follow optional type parameters.

1 type Par<A = string, B> = [A, B]
                       ~
```

Os obrigatórios vêm antes. É a mesma regra dos parâmetros opcionais de uma função.

## Um padrão que olha para o outro

O segundo pode usar o primeiro:

```ts olha.ts
type Conversor<Entrada, Saida = Entrada> = (item: Entrada) => Saida

const dobrar: Conversor<number> = (peso) => peso * 2
const escrever: Conversor<number, string> = (peso) => `${peso} kg`

console.log(dobrar(4), escrever(4))
```

O resultado:

```text saída
8 4 kg
```

## Em funções, só quando falta pista

```ts funcao.ts
function criarFila<T = string>(iniciais: T[] = []) {
  return [...iniciais]
}

const a = criarFila()
//    ^?
const b = criarFila([4, 9])
//    ^?
const c = criarFila<boolean>()
//    ^?
```

O resultado:

```text saída
const a: string[]
const b: number[]
const c: boolean[]
```

A ordem de quem manda: o que você **escreve**, depois o que o conferente **descobre**, e só no fim o **padrão**.

## Qual padrão escolher

| Padrão | Efeito |
| --- | --- |
| `= unknown` | Quem não preencher terá de conferir antes de usar |
| `= any` | Quem não preencher perde a proteção, sem aviso |
| `= never` | Quem não preencher não consegue pôr nada |
| Um tipo comum | Bom quando quase todo uso é igual |

> [!nao] Para evoluir sem quebrar
>
> Acrescentar um parâmetro de tipo a uma interface quebra todo mundo que já a usa. Acrescentar **com padrão** não quebra ninguém. É assim que bibliotecas crescem.

> [!atencao] O padrão esconde esquecimentos
>
> Com um padrão, ninguém é avisado de que deixou de preencher. Se preencher importa, deixe obrigatório.
