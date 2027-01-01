> [!definicao]
>
> Uma **Promise** é um valor que **ainda vai chegar**. `Promise<Caixa>` se lê "promessa de uma caixa". Toda função marcada com `async` devolve uma Promise, e o tipo entre `< >` diz o que virá dentro.

> [!analogia] O canhoto da retirada
>
> Você pede uma caixa do depósito central. O Téo entrega um **canhoto**: "vale 1 caixa, amanhã". O canhoto não é a caixa. Não dá para abri-lo nem pesá-lo. Você **espera** (`await`), troca o canhoto e aí, sim, tem a caixa.

```animacao
canhoto-da-retirada-ts
```

## A etiqueta

```ts buscar.ts
type Caixa = { codigo: string; peso: number }

async function buscar(codigo: string): Promise<Caixa> {
  await new Promise((pronto) => setTimeout(pronto, 20))
  return { codigo, peso: 4 }
}

const canhoto = buscar('A1')
//    ^?
const caixa = await canhoto
//    ^?

console.log(caixa.peso)

export {}
```

O resultado:

```text saída
const canhoto: Promise<Caixa>
const caixa: Caixa
4
```

No `return`, você devolve a **caixa**. O `async` a embrulha na promessa. Por isso o retorno anotado é `Promise<Caixa>`, e não `Caixa`:

```ts errado.ts
async function pesar(): number {
  return 4
}
```

O resultado:

```text saída
errado.ts:1:25 - error TS1064: The return type of an async function or method must be the global Promise<T> type. Did you mean to write 'Promise<number>'?

1 async function pesar(): number {
                          ~~~~~~
```

## O await esquecido

Este é o erro mais comum com código assíncrono. Em JavaScript, ele passa calado. Aqui:

```ts esquecido.ts
async function buscarPeso() {
  return 4
}

const peso = buscarPeso()
console.log(peso + 1)

const caixa = (async () => ({ codigo: 'A1' }))()
console.log(caixa.codigo)
```

O resultado:

```text saída
esquecido.ts:6:13 - error TS2365: Operator '+' cannot be applied to types 'Promise<number>' and '1'.

6 console.log(peso + 1)
              ~~~~~~~~

  esquecido.ts:6:13 - Did you forget to use 'await'?
    6 console.log(peso + 1)
                  ~~~~~~~~

esquecido.ts:9:19 - error TS2339: Property 'codigo' does not exist on type 'Promise<{ codigo: string; }>'.

9 console.log(caixa.codigo)
                    ~~~~~~

  esquecido.ts:9:19 - Did you forget to use 'await'?
    9 console.log(caixa.codigo)
                        ~~~~~~
```

As duas mensagens citam `Promise`. Quando vir essa palavra em um erro, procure o `await` que falta. O próprio conferente pergunta: "Did you forget to use 'await'?", ou seja, "você esqueceu o `await`?".

Há um caso que ele **não** pega: chamar a função e ignorar o resultado, como em `gravar(caixa)`. Nada é usado, então nada está errado para os tipos. A regra `no-floating-promises`, do typescript-eslint, cuida disso.

## Várias ao mesmo tempo

`Promise.all` mantém o tipo de cada posição:

```ts juntas.ts
async function peso() {
  return 4
}

async function destino() {
  return 'Recife'
}

const resultado = await Promise.all([peso(), destino()])
//    ^?
const [kg, cidade] = resultado

console.log(kg.toFixed(1), cidade.toUpperCase())

export {}
```

O resultado:

```text saída
const resultado: [number, string]
4.0 RECIFE
```

Uma tupla: número na primeira posição, texto na segunda.

`Promise.allSettled` devolve, para cada uma, um objeto com `status`. Confira o `status` antes de usar `value`.

## Aceitar com e sem promessa

Uma função que recebe um callback pode aceitar os dois tipos:

```ts ambos.ts
async function executar(nome: string, tarefa: () => string | Promise<string>) {
  const resposta = await tarefa()
  console.log(`${nome}: ${resposta}`)
}

await executar('rápida', () => 'pronta')
await executar('lenta', async () => 'pronta também')

export {}
```

O resultado:

```text saída
rápida: pronta
lenta: pronta também
```

O `await` funciona nos dois casos: se não for promessa, ele só passa o valor adiante.

| Tipo | Quer dizer |
| --- | --- |
| `Promise<Caixa>` | Uma caixa, mais tarde |
| `Promise<Caixa \| undefined>` | Talvez uma caixa, mais tarde |
| `Promise<void>` | Espere acabar; não há resultado |
| `Promise<Caixa>[]` | Várias promessas separadas |
| `Promise<Caixa[]>` | Uma promessa de várias caixas |

> [!atencao] O tipo não fala da falha
>
> `Promise<Caixa>` não avisa que a busca pode dar errado. O erro sai pelo `catch`, com o tipo `unknown`. Trate-o em algum lugar.
