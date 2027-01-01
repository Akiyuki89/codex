> [!definicao]
>
> **`for await...of`** percorre uma fonte em que **cada item chega com o tempo**: linhas de um arquivo, pedaços de um download, páginas de uma API. Ele espera o próximo, roda a volta e espera de novo.

> [!analogia] A esteira de malas
>
> Você está no aeroporto. As malas não vêm todas juntas: aparecem **uma a uma**, com pausas. Você pega uma, cuida dela e espera a seguinte. Quando a sua aparece, **vai embora**, sem esperar o resto.

```animacao
esteira-de-malas-js
```

## Um gerador assíncrono

```js malas.mjs
async function* esteira() {
  for (const mala of ['azul', 'preta', 'verde']) {
    await new Promise((ok) => setTimeout(ok, 5))
    yield mala
  }
}

for await (const mala of esteira()) {
  console.log('chegou a', mala)
}
```

O resultado:

```text saída
chegou a azul
chegou a preta
chegou a verde
```

`async function*` junta as duas ideias: pode **esperar** (`await`) e **entregar aos poucos** (`yield`).

## Todas as páginas de uma API

```js paginas.mjs
const paginas = {
  1: { itens: ['uva', 'coco'], proxima: 2 },
  2: { itens: ['menta', 'limão'], proxima: 3 },
  3: { itens: ['figo'], proxima: null },
}
const buscarPagina = async (n) => {
  console.log('  (pediu a página', n + ')')
  return paginas[n]
}

async function* todosOsSabores() {
  let n = 1
  while (n) {
    const { itens, proxima } = await buscarPagina(n)
    yield* itens
    n = proxima
  }
}

for await (const sabor of todosOsSabores()) {
  console.log(sabor)
  if (sabor === 'menta') break
}
```

O resultado:

```text saída
  (pediu a página 1)
uva
coco
  (pediu a página 2)
menta
```

Quem usa vê uma lista corrida e nem sabe que há páginas. E, com o `break`, a **terceira nunca foi pedida**.

## Um arquivo, linha a linha

```js linhas.mjs
import { open } from 'node:fs/promises'

const arquivo = await open('vendas.csv')
let total = 0
for await (const linha of arquivo.readLines()) {
  total += Number(linha.split(',')[1])
}
console.log('total', total)
```

```text saída
total 27
```

Um arquivo de dez gigabytes passa por aqui sem encher a memória.

| Fonte | Já aceita `for await` |
| --- | --- |
| Streams do Node.js | Sim |
| `resposta.body` do `fetch` | No Node.js e em boa parte dos navegadores; confira o suporte |
| Uma lista de Promises | Sim, mas `Promise.all` costuma ser melhor |

> [!atencao] É um de cada vez
>
> O laço só pede o próximo depois de terminar a volta. Se cada item leva um segundo para ser tratado, cem itens levam cem segundos. Isso protege a memória, e pode ser lento. Se a ordem não importa, distribua entre alguns trabalhadores.
