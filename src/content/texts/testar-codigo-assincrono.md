> [!definicao]
>
> Um teste assíncrono precisa **esperar** antes de conferir. A ferramenta sabe que deve aguardar quando a função do teste **devolve uma Promise**, e é isso que `async` faz.

> [!analogia] O professor apressado
>
> Ele entrega a prova e, sem esperar ninguém escrever, recolhe as folhas **em branco** e dá dez a todos, porque "não há nenhum erro". Um teste sem `await` é esse professor.

```animacao
professor-apressado-js
```

## O perigo silencioso

```js perigo.test.js
import { expect, test } from 'vitest'
const buscarPreco = async (s) => (s === 'uva' ? 8 : Promise.reject(new Error('não temos')))

test('sem await: passa mesmo errado', () => {
  buscarPreco('uva').then((p) => {
    try { expect(p).toBe(999) } catch { /* tarde demais: o teste já acabou */ }
  })
})

test('com await: confere de verdade', async () => {
  expect(await buscarPreco('uva')).toBe(8)
})

test('esperando um erro', async () => {
  await expect(buscarPreco('figo')).rejects.toThrow('não temos')
})
```

```text npx vitest run
 ✓ callback.test.js > callback
 ✓ perigo.test.js > sem await: passa mesmo errado
 ✓ perigo.test.js > com await: confere de verdade
 ✓ perigo.test.js > esperando um erro

 Test Files  2 passed (2)
      Tests  4 passed (4)
```

O primeiro comparou 8 com 999 e ficou **verde**. O `try` vazio está ali para imitar um código que engole o erro. Sem ele, o Vitest acusaria um erro solto no fim, e mesmo assim sem dizer de qual teste veio.

## As formas

| Quero conferir | Escreva |
| --- | --- |
| O valor | `expect(await f()).toBe(8)` |
| O valor, em uma linha | `await expect(f()).resolves.toBe(8)` |
| O erro | `await expect(f()).rejects.toThrow('...')` |
| Algo que vai acontecer | `await vi.waitFor(() => expect(avisar).toHaveBeenCalled())` |
| Um evento | `const [e] = await once(emissor, 'pronto')` |

O `await` antes de `expect(...).rejects` é **obrigatório**. Sem ele, voltamos ao professor apressado.

## Com callbacks

Transforme em Promise e espere:

```js callback.test.js
import { expect, test } from 'vitest'
const preparar = (cb) => setTimeout(() => cb(null, 'sundae'), 5)

test('callback', async () => {
  const pronto = await new Promise((ok, falha) =>
    preparar((erro, valor) => (erro ? falha(erro) : ok(valor))))
  expect(pronto).toBe('sundae')
})
```

```text npx vitest run
 ✓ callback.test.js > callback

 Test Files  1 passed (1)
      Tests  1 passed (1)
```

## Não durma, espere

```js
await new Promise((ok) => setTimeout(ok, 1000))   // torce para dar tempo
await vi.waitFor(() => expect(lista).toHaveLength(3))   // confere até dar
```

A pausa fixa é lenta quando sobra tempo e falha quando falta. O `waitFor` termina **assim que** a condição vale.

> [!atencao] O teste que nunca termina
>
> `Test timed out in 5000ms` quer dizer que alguma Promise nunca se resolveu: um callback não chamado, um relógio falso que ninguém adiantou. Aumentar o limite só faz você esperar mais pelo mesmo erro.
