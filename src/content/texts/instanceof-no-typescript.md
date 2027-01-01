> [!definicao]
>
> **`valor instanceof Classe`** responde se o objeto **foi criado** por aquela classe ou por uma filha dela. O TypeScript aproveita a resposta e estreita o tipo.

> [!analogia] O selo de fábrica
>
> Cada peça sai da fábrica com um **selo em relevo** no fundo. Para saber de onde ela veio, vire e olhe. Uma cópia perfeita, feita em casa, tem a mesma forma e as mesmas medidas, mas **não tem o selo**. `instanceof` olha o selo, e não a forma.

```animacao
selo-de-fabrica-ts
```

## Estreitando com classes

```ts classes.ts
function descrever(valor: Date | Map<string, number> | string) {
  if (valor instanceof Date) return valor.getUTCFullYear()
  if (valor instanceof Map) return valor.size

  const resto = valor
  //    ^?
  return resto.length
}

console.log(descrever(new Date('2027-01-05')), descrever(new Map()), descrever('galpão'))
```

O resultado:

```text saída
const resto: string
2027 0 6
```

## O uso mais comum: erros

No `catch`, o que chega é `unknown`. O `instanceof` abre a caixa:

```ts erros.ts
class PesoInvalido extends Error {
  readonly peso: number

  constructor(peso: number) {
    super(`peso ${peso} não pode`)
    this.peso = peso
  }
}

function tentar(acao: () => void) {
  try {
    acao()
    return 'certo'
  } catch (erro) {
    if (erro instanceof PesoInvalido) return `recuse ${erro.peso} kg`
    if (erro instanceof Error) return erro.message
    return String(erro)
  }
}

console.log(tentar(() => { throw new PesoInvalido(-4) }))
console.log(tentar(() => { throw new Error('sem luz') }))
console.log(tentar(() => { throw 'um texto' }))
```

O resultado:

```text saída
recuse -4 kg
sem luz
um texto
```

A ordem importa: a filha **antes** da mãe. `PesoInvalido` também é um `Error`, e a pergunta geral a pegaria primeiro.

## Interface não tem selo

```ts interface.ts
interface Caixa {
  codigo: string
}

function ehCaixa(valor: unknown) {
  return valor instanceof Caixa
}
```

O resultado:

```text saída
interface.ts:6:27 - error TS2693: 'Caixa' only refers to a type, but is being used as a value here.

6   return valor instanceof Caixa
                            ~~~~~
```

A interface some antes de o programa rodar. Não há nada para comparar.

## Cópia sem selo

```ts copia.ts
class Caixa {
  codigo = 'A1'
}

const original = new Caixa()
const copia: Caixa = { ...original }
const deJson = JSON.parse(JSON.stringify(original)) as Caixa

console.log(original instanceof Caixa, copia instanceof Caixa, deJson instanceof Caixa)
```

O resultado:

```text saída
true false false
```

O conferente aceitou a cópia, porque o **formato** é igual. O `instanceof` recusou, porque a **origem** é outra. Nenhum dos dois está errado: são perguntas diferentes.

## Duas fábricas com o mesmo nome

Se o projeto tem **duas cópias** da mesma biblioteca instaladas, cada uma tem a sua classe. Um objeto de uma não é instância da outra, e o `instanceof` responde `false` sem explicação. O mesmo acontece entre uma página e um `iframe`. Nesses casos, compare um campo, como `erro.name === 'PesoInvalido'`.

| Situação | `instanceof` serve? |
| --- | --- |
| `Date`, `Map`, `Error` | Sim |
| Classe sua, no mesmo programa | Sim |
| Interface ou `type` | Não |
| Dado de JSON, de banco, de rede | Não |
| Texto e número | Não: use `typeof` |

> [!atencao] Para erros, existe algo mais firme
>
> `Error.isError(valor)` reconhece um erro mesmo quando ele vem de outro contexto. É recente: confira se o seu ambiente já tem antes de usar.
