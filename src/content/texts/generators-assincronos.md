> [!definicao]
>
> Um **generator assíncrono** junta duas ideias: **esperar** (`await`) e **entregar aos poucos** (`yield`). Escreve-se `async function*`. Cada item chega dentro de uma Promise, e quem percorre usa **`for await...of`**.

> [!analogia] O entregador da fazenda
>
> A Bia compra fruta de uma fazenda longe. Ela não quer esperar a colheita inteira. O entregador traz **uma caixa**, ela usa, e só então ele volta para buscar **a próxima**. Cada viagem demora. Se ela já tem fruta suficiente, diz "por hoje chega", e a viagem seguinte nem acontece.

```animacao
entregador-da-fazenda-js
```

## O primeiro

```js primeiro.mjs
const esperar = (ms) => new Promise((r) => setTimeout(r, ms))

async function* caixas() {
  for (const fruta of ['uva', 'coco', 'figo']) {
    await esperar(20)
    yield fruta
  }
}

for await (const fruta of caixas()) {
  console.log('chegou', fruta)
}
console.log('acabou')
```

O resultado:

```text saída
chegou uva
chegou coco
chegou figo
acabou
```

O `for await` pede, **espera**, entrega ao corpo do laço e só então pede de novo.

## O uso clássico: páginas de uma API

Quase toda API devolve listas em páginas. O generator esconde essa chatice:

```js paginas.mjs
const TOTAL = ['Ana', 'Rui', 'Eva', 'Léo', 'Bia']

async function buscarPagina(n) {
  console.log(`  (buscou a página ${n})`)
  const inicio = (n - 1) * 2
  return { itens: TOTAL.slice(inicio, inicio + 2), temMais: inicio + 2 < TOTAL.length }
}

async function* clientes() {
  for (let n = 1; ; n++) {
    const pagina = await buscarPagina(n)
    yield* pagina.itens
    if (!pagina.temMais) return
  }
}

for await (const nome of clientes()) {
  console.log(nome)
  if (nome === 'Eva') break
}
```

O resultado:

```text saída
  (buscou a página 1)
Ana
Rui
  (buscou a página 2)
Eva
```

Quem usa vê uma lista de clientes. Não sabe que existem páginas. E a **terceira página nunca foi buscada**, porque paramos na Eva. Aqui `buscarPagina` é de mentira. Na vida real, ali dentro haveria um `fetch`.

## Tudo de uma vez

```js tudo.mjs
async function* caixas() {
  yield 'uva'
  yield 'coco'
}

console.log(await Array.fromAsync(caixas()))
```

O resultado:

```text saída
[ 'uva', 'coco' ]
```

O spread `[...caixas()]` **não funciona** com generators assíncronos: ele não sabe esperar.

## Fazer um objeto assíncrono e iterável

O nome combinado é `Symbol.asyncIterator`. Muita coisa pronta já o tem: a leitura de arquivos no Node.js e o corpo de uma resposta do `fetch`.

```js linhas.mjs
import { createReadStream, writeFileSync } from 'node:fs'
import { createInterface } from 'node:readline'

writeFileSync('pedidos.txt', 'Ana;uva\nRui;coco\nEva;menta\n')

const linhas = createInterface({ input: createReadStream('pedidos.txt') })
for await (const linha of linhas) {
  const [cliente, sabor] = linha.split(';')
  console.log(cliente, 'pediu', sabor)
}
```

O resultado:

```text saída
Ana pediu uva
Rui pediu coco
Eva pediu menta
```

O arquivo é lido aos pedaços. Com um de vários gigabytes, o código seria o mesmo.

| | `function*` | `async function*` |
| --- | --- | --- |
| Usa `await` dentro | Não | Sim |
| `next()` devolve | `{ value, done }` | Uma Promise disso |
| Percorre com | `for...of` | `for await...of` |
| Juntar tudo | `[...g()]` | `await Array.fromAsync(g())` |
| Nome do método | `Symbol.iterator` | `Symbol.asyncIterator` |

## Erros chegam no laço

```js erro.mjs
async function* caixas() {
  yield 'uva'
  throw new Error('a estrada fechou')
}

try {
  for await (const c of caixas()) console.log(c)
} catch (erro) {
  console.log('parou:', erro.message)
}
```

O resultado:

```text saída
uva
parou: a estrada fechou
```

> [!atencao] Um de cada vez pode ser devagar
>
> O `for await` só busca o próximo depois de terminar o atual. Se você já conhece os dez endereços, `Promise.all` busca todos ao mesmo tempo. Use o generator quando a próxima busca **depende** da anterior, ou quando talvez não precise de todas.
