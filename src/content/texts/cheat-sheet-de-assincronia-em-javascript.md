> [!definicao]
>
> As receitas assíncronas que se repetem em todo projeto.

> [!analogia] Os cartões de emergência do avião
>
> Ninguém lê um livro na hora do aperto. Há um **cartão plastificado** no bolso da poltrona: desenho, passo, pronto.

```animacao
cartao-do-aviao-js
```

## Esperar

```js
const esperar = (ms) => new Promise((ok) => setTimeout(ok, ms))

const a = await um()                              // um depois do outro
const b = await outro(a)

const [x, y] = await Promise.all([um(), outro()]) // juntos

for (const item of lista) await tratar(item)      // em ordem
await Promise.all(lista.map(tratar))              // todos juntos
```

## Qual das quatro

| | Termina quando | Se alguém falha |
| --- | --- | --- |
| `Promise.all` | Todas dão certo | Falha na hora |
| `Promise.allSettled` | Todas terminam | Nunca falha: olhe `status` |
| `Promise.any` | A primeira dá certo | Ignora; falha só se todas falharem |
| `Promise.race` | A primeira termina | Falha, se a primeira foi erro |

## Pedir à rede

```js
async function pedir(url, { dados, ...opcoes } = {}) {
  const r = await fetch(url, {
    signal: AbortSignal.timeout(10_000),
    ...(dados && {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify(dados),
    }),
    ...opcoes,
  })
  if (!r.ok) throw new Error(`HTTP ${r.status}`)
  return r.status === 204 ? null : r.json()
}
```

## Cancelar

```js
let controle
async function buscar(texto) {
  controle?.abort()                   // desiste do anterior
  controle = new AbortController()
  try {
    mostrar(await pedir(`/busca?q=${encodeURIComponent(texto)}`, { signal: controle.signal }))
  } catch (e) {
    if (e.name !== 'AbortError') throw e
  }
}
```

## A ordem

```js ordem.js
console.log('1 código')
setTimeout(() => console.log('5 setTimeout'))
Promise.resolve().then(() => console.log('3 then'))
queueMicrotask(() => console.log('4 microtarefa'))
console.log('2 código')
```

O resultado:

```text saída
1 código
2 código
3 then
4 microtarefa
5 setTimeout
```

Código comum, depois **todas** as microtarefas, depois **uma** tarefa.

## Diagnóstico

| Sintoma | Causa provável |
| --- | --- |
| `Promise { <pending> }`, `[object Promise]` | Faltou `await` |
| `undefined` depois de um `.then` | Faltou `return` lá dentro |
| `if (temEstoque())` sempre verdadeiro | Faltou `await` |
| A página "termina" antes do trabalho | `forEach` com `async` |
| `Unexpected token '<'` | Veio HTML: confira o status |
| `Body has already been read` | Leu o corpo duas vezes: `clone()` |
| `Failed to fetch` | Sem rede, endereço errado ou CORS |
| Resposta velha por cima da nova | Cancele a anterior |

> [!atencao] O try sem await
>
> `try { return buscar() } catch {}` não pega nada: a Promise sai do `try` antes de falhar. Dentro de um `try`, escreva `return await buscar()`.
