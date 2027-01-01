> [!definicao]
>
> Uma **interface genérica** é a descrição de um objeto com um **campo de tipo em aberto**. `Resposta<T>` diz: "todo mundo tem `status` e `quando`; o campo `dados` é do tipo que você escolher".

> [!analogia] O envelope da transportadora
>
> Todo envelope tem o mesmo cabeçalho: número, data, remetente. O que vai **dentro** muda: uma nota fiscal, uma foto, uma lista. O Téo não manda imprimir um modelo de envelope para cada conteúdo. Há **um** modelo, com a linha "contém: **_____**".

```animacao
envelope-com-conteudo-ts
```

## Um envelope, vários conteúdos

```ts envelope.ts
interface Resposta<T> {
  status: number
  quando: string
  dados: T
}

interface Caixa {
  codigo: string
  peso: number
}

const uma: Resposta<Caixa> = {
  status: 200,
  quando: '2027-01-05',
  dados: { codigo: 'A1', peso: 4 },
}

const varias: Resposta<Caixa[]> = {
  status: 200,
  quando: '2027-01-05',
  dados: [{ codigo: 'B2', peso: 9 }],
}

console.log(uma.dados.codigo, varias.dados.length)
```

O resultado:

```text saída
A1 1
```

## O preenchimento é obrigatório

```ts faltou.ts
interface Resposta<T> {
  status: number
  dados: T
}

const resposta: Resposta = { status: 200, dados: 'oi' }
```

O resultado:

```text saída
faltou.ts:6:17 - error TS2314: Generic type 'Resposta<T>' requires 1 type argument(s).

6 const resposta: Resposta = { status: 200, dados: 'oi' }
                  ~~~~~~~~
```

Diferente de uma função, aqui o conferente **não adivinha** pelo conteúdo. Ou você preenche, ou a interface traz um valor padrão.

## Com type é igual

```ts pagina.ts
type Pagina<Item> = {
  itens: Item[]
  pagina: number
  total: number
}

function primeiros<Item>(pagina: Pagina<Item>, quantos: number) {
  return pagina.itens.slice(0, quantos)
}

const pagina: Pagina<string> = { itens: ['A1', 'B2', 'C3'], pagina: 1, total: 30 }
const dois = primeiros(pagina, 2)
//    ^?
console.log(dois)
```

O resultado:

```text saída
const dois: string[]
[ 'A1', 'B2' ]
```

A função trabalha com **qualquer** página e não esquece de que são os itens.

## Juntando com uma busca

```ts busca.ts
interface Resposta<T> {
  status: number
  dados: T
}

const servidor: Record<string, unknown> = {
  '/caixas/A1': { codigo: 'A1', peso: 4 },
}

async function buscar<T>(rota: string, conferir: (dados: unknown) => T): Promise<Resposta<T>> {
  return { status: 200, dados: conferir(servidor[rota]) }
}

function comoCaixa(dados: unknown) {
  const { codigo, peso } = dados as { codigo: unknown; peso: unknown }
  if (typeof codigo !== 'string' || typeof peso !== 'number') throw new Error('caixa inválida')
  return { codigo, peso }
}

const resposta = await buscar('/caixas/A1', comoCaixa)
//    ^?
console.log(resposta.dados.peso)

export {}
```

O resultado:

```text saída
const resposta: Resposta<{
    codigo: string;
    peso: number;
}>
4
```

O T não foi chutado: ele veio da função `comoCaixa`, que **olha** os dados. É a diferença entre pedir `buscar<Caixa>(...)` e ter certeza.

## Onde colocar o T

| Escrita | Quem escolhe o T |
| --- | --- |
| `interface Cofre<T> { abrir(): T }` | Quem **usa o tipo**, uma vez |
| `interface Cofre { abrir<T>(): T }` | Quem **chama o método**, a cada chamada |

Na primeira, o cofre tem dono. Na segunda, qualquer um diz o que quer tirar, e o conferente acredita. Quase sempre você quer a primeira.

> [!atencao] Não crie um envelope para um conteúdo só
>
> Se existe uma única resposta no sistema, escreva o tipo direto. O generic se paga a partir do segundo uso.
