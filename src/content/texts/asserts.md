> [!definicao]
>
> Uma **função de afirmação** não responde sim ou não. Ela **para tudo**, com um erro, se a condição for falsa. O retorno **`asserts valor is Caixa`** conta isso ao conferente: "se o programa **passou** por mim, então era uma `Caixa`".

> [!analogia] A catraca
>
> Um porteiro pode **responder** se você tem ingresso. A **catraca** não responde nada: ou ela gira, ou você fica. Quem está do lado de dentro não precisa mostrar o ingresso de novo. Estar ali já prova.

```animacao
catraca-do-galpao-ts
```

## A catraca em código

```ts catraca.ts
function garantirTexto(valor: unknown, nome: string): asserts valor is string {
  if (typeof valor !== 'string') {
    throw new Error(`${nome} deveria ser texto, e veio ${typeof valor}`)
  }
}

const recebido: unknown = JSON.parse('"a1"')

garantirTexto(recebido, 'codigo')
console.log(recebido.toUpperCase())

try {
  garantirTexto(42, 'zona')
} catch (erro) {
  console.log((erro as Error).message)
}
```

O resultado:

```text saída
A1
zona deveria ser texto, e veio number
```

Depois da linha `garantirTexto(...)`, não há `if`. O conferente sabe que só passa quem é texto.

## Afirmar uma condição qualquer

A outra forma não cita um tipo. Ela recebe uma **condição**:

```ts condicao.ts
function garantir(condicao: unknown, mensagem: string): asserts condicao {
  if (!condicao) throw new Error(mensagem)
}

interface Caixa {
  codigo: string
  nota?: string
}

function imprimirNota(caixa: Caixa | undefined) {
  garantir(caixa, 'caixa não encontrada')
  garantir(caixa.nota !== undefined, `${caixa.codigo} está sem nota`)

  return caixa.nota.toUpperCase()
}

console.log(imprimirNota({ codigo: 'A1', nota: 'n-7' }))
```

O resultado:

```text saída
N-7
```

Cada linha deixa o tipo menor: primeiro sai o `undefined` da caixa, depois o da nota.

## Guarda ou afirmação?

| | `valor is Caixa` | `asserts valor is Caixa` |
| --- | --- | --- |
| Devolve | `true` ou `false` | Nada |
| Se não for | Você decide o que fazer | Lança um erro |
| Uso | `if (ehCaixa(x))` | Uma linha solta |
| Bom para | Casos esperados | Casos que **não deveriam** acontecer |

## Precisa estar anotada

Com uma função guardada em `const` sem tipo, o conferente recusa:

```ts anotada.ts
const garantir = (condicao: unknown): asserts condicao => {
  if (!condicao) throw new Error('falhou')
}

const peso: number | null = Math.random() > 2 ? 4 : null
garantir(peso !== null)
```

O resultado:

```text saída
anotada.ts:6:1 - error TS2775: Assertions require every name in the call target to be declared with an explicit type annotation.

6 garantir(peso !== null)
  ~~~~~~~~

  anotada.ts:1:7 - 'garantir' needs an explicit type annotation.
    1 const garantir = (condicao: unknown): asserts condicao => {
            ~~~~~~~~
```

Ele precisa conhecer a promessa **antes** de analisar o caminho do código. Use `function`, como nos exemplos acima, ou anote a variável com o tipo inteiro.

## A função do próprio Node

O Node traz uma pronta, com a mesma assinatura:

```ts node.ts
import assert from 'node:assert/strict'

const caixas = new Map([['A1', { peso: 4 }]])
const caixa = caixas.get('A1')

assert(caixa, 'A1 deveria existir')
console.log(caixa.peso)
```

O resultado:

```text saída
4
```

É ótima em testes. Em respostas para o usuário, prefira tratar o caso com um `if` e uma mensagem boa.

> [!atencao] Ela também pode mentir
>
> Uma função `asserts` de corpo vazio compila sem aviso, e dali em diante o tipo está errado. O `throw` é responsabilidade sua.
