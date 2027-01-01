> [!definicao]
>
> Uma conferência é **exaustiva** quando trata **todos** os casos possíveis. No TypeScript, a prova é o tipo `never`: se nada ficou de fora, o que **sobra** não pode existir. Se sobrar algo, a linha vira erro.

> [!analogia] A bandeja que deve ficar vazia
>
> No fim do dia, a Lia separa as encomendas: norte aqui, sul ali. Debaixo da mesa há uma bandeja com um **alarme**: ela deve terminar **vazia**. No dia em que criam a zona leste e ninguém avisa, um pacote cai na bandeja, e o alarme toca. O esquecimento não passa da mesa.

```animacao
bandeja-com-alarme-ts
```

## Sem alarme

```ts calado.ts
type Zona = 'norte' | 'sul' | 'leste'

function taxa(zona: Zona) {
  if (zona === 'norte') return 30
  if (zona === 'sul') return 12
}

console.log(taxa('leste'))
```

O resultado:

```text saída
undefined
```

Alguém criou `'leste'`, e esta função ficou para trás. Saiu `undefined`, sem aviso.

## Com alarme

```ts alarme.ts
type Zona = 'norte' | 'sul' | 'leste'

function taxa(zona: Zona) {
  switch (zona) {
    case 'norte':
      return 30
    case 'sul':
      return 12
    default: {
      const sobra: never = zona
      return sobra
    }
  }
}
```

O resultado:

```text saída
alarme.ts:10:13 - error TS2322: Type '"leste"' is not assignable to type 'never'.

10       const sobra: never = zona
               ~~~~~
```

A mensagem diz até **qual** caso ficou de fora: `"leste"`. Trate-o, e `zona` passa a ser `never` no fim. O erro some.

## Uma função para isso

```ts funcao.ts
function nuncaDeveria(valor: never): never {
  throw new Error(`caso não tratado: ${JSON.stringify(valor)}`)
}

type Zona = 'norte' | 'sul'

function taxa(zona: Zona) {
  switch (zona) {
    case 'norte':
      return 30
    case 'sul':
      return 12
    default:
      return nuncaDeveria(zona)
  }
}

console.log(taxa('sul'))

try {
  taxa('oeste' as Zona)
} catch (erro) {
  console.log((erro as Error).message)
}
```

O resultado:

```text saída
12
caso não tratado: "oeste"
```

Ela protege duas vezes: na conferência, contra o esquecimento, e com o programa rodando, contra um valor estranho que veio de fora.

## satisfies never

Uma linha só, sem função:

```ts satisfaz.ts
type Volume = { tipo: 'caixa'; peso: number } | { tipo: 'carta' } | { tipo: 'tubo' }

function preco(volume: Volume) {
  switch (volume.tipo) {
    case 'caixa':
      return volume.peso * 3
    case 'carta':
      return 2
    default:
      volume satisfies never
      return 0
  }
}
```

O resultado:

```text saída
satisfaz.ts:10:14 - error TS1360: Type '{ tipo: "tubo"; }' does not satisfy the expected type 'never'.

10       volume satisfies never
                ~~~~~~~~~
```

## O retorno anotado também ajuda

Se você escreve `: number` no retorno, a função incompleta já reclama:

```ts retorno.ts
type Zona = 'norte' | 'sul' | 'leste'

function taxa(zona: Zona): number {
  switch (zona) {
    case 'norte':
      return 30
    case 'sul':
      return 12
  }
}
```

O resultado:

```text saída
retorno.ts:3:28 - error TS2366: Function lacks ending return statement and return type does not include 'undefined'.

3 function taxa(zona: Zona): number {
                             ~~~~~~
```

Avisa que falta algo, mas não diz **o quê**. E não serve para funções que não devolvem nada.

## Ou uma tabela

Quando cada caso é só um valor, troque o `switch` por um objeto:

```ts tabela.ts
type Zona = 'norte' | 'sul' | 'leste'

const taxas: Record<Zona, number> = {
  norte: 30,
  sul: 12,
}
```

O resultado:

```text saída
tabela.ts:3:7 - error TS2741: Property 'leste' is missing in type '{ norte: number; sul: number; }' but required in type 'Record<Zona, number>'.

3 const taxas: Record<Zona, number> = {
        ~~~~~
```

| Jeito | Diz qual caso falta? | Protege ao rodar? |
| --- | --- | --- |
| `const sobra: never` | Sim | Não |
| Função que lança erro | Sim | Sim |
| `satisfies never` | Sim | Não |
| Retorno anotado | Não | Não |
| `Record<Zona, ...>` | Sim | Não |

> [!atencao] Um default genérico desliga o alarme
>
> `default: return 0` engole qualquer caso novo, calado. Em uniões que você controla, o `default` deve ser o alarme, e não uma resposta.
