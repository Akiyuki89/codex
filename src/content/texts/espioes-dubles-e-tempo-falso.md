> [!definicao]
>
> **Dublê** é qualquer substituto usado em um teste. Um **espião** (*spy*) anota como foi chamado. Um **stub** devolve respostas prontas. Um **fake** é uma versão simplificada que funciona de verdade.

> [!analogia] O dublê de cinema
>
> O **dublê** pula do prédio no lugar do ator. O **espião** fica no canto anotando: "entrou às 9h, com uma pasta azul". E o **relógio do estúdio** marca meia-noite quando o diretor quer, sem ninguém esperar anoitecer.

```animacao
estudio-de-cinema-js
```

## Espião e stub

```js avisar.test.js
import { expect, test, vi } from 'vitest'

async function fecharPedido(pedido, { cobrar, avisar }) {
  const recibo = await cobrar(pedido.total)
  if (recibo.ok) avisar(pedido.cliente, 'Pago!')
  return recibo.ok
}

test('avisa só depois de cobrar', async () => {
  const cobrar = vi.fn().mockResolvedValue({ ok: true })   // stub
  const avisar = vi.fn()                                    // espião

  await fecharPedido({ cliente: 'Léo', total: 16 }, { cobrar, avisar })

  expect(cobrar).toHaveBeenCalledWith(16)
  expect(avisar).toHaveBeenCalledExactlyOnceWith('Léo', 'Pago!')
})

test('cartão recusado não avisa ninguém', async () => {
  const cobrar = vi.fn().mockResolvedValue({ ok: false })
  const avisar = vi.fn()

  expect(await fecharPedido({ cliente: 'Léo', total: 16 }, { cobrar, avisar })).toBe(false)
  expect(avisar).not.toHaveBeenCalled()
})
```

```text npx vitest run
 ✓ avisar.test.js > avisa só depois de cobrar
 ✓ avisar.test.js > cartão recusado não avisa ninguém

 Test Files  1 passed (1)
      Tests  2 passed (2)
```

## Um fake

```js
const criarBancoFalso = () => {
  const dados = new Map()
  return {
    salvar: async (p) => void dados.set(p.id, p),
    buscar: async (id) => dados.get(id) ?? null,
  }
}
```

Ele **funciona**. O teste confere o resultado ("salvei e achei"), e não cada chamada.

## Adiantar o relógio

```js relogio.test.js
import { afterEach, beforeEach, expect, test, vi } from 'vitest'

beforeEach(() => vi.useFakeTimers())
afterEach(() => vi.useRealTimers())

test('a promoção acaba à meia-noite', () => {
  vi.setSystemTime(new Date('2027-01-01T23:59:00'))
  const emPromocao = () => new Date().getDate() === 1

  expect(emPromocao()).toBe(true)
  vi.advanceTimersByTime(60_000)
  expect(emPromocao()).toBe(false)
})

test('o lembrete toca em uma hora', async () => {
  const tocar = vi.fn()
  setTimeout(tocar, 3_600_000)

  await vi.advanceTimersByTimeAsync(3_600_000)
  expect(tocar).toHaveBeenCalledOnce()
})
```

```text npx vitest run
 ✓ relogio.test.js > a promoção acaba à meia-noite
 ✓ relogio.test.js > o lembrete toca em uma hora

 Test Files  1 passed (1)
      Tests  2 passed (2)
```

Uma hora passou em poucos milésimos. Use a versão **`Async`** quando há `await` no caminho.

| Preciso | Use |
| --- | --- |
| Saber se foi chamado | Espião: `vi.fn()` |
| Controlar a resposta | Stub: `mockResolvedValue`, `mockReturnValue` |
| Espiar sem trocar | `vi.spyOn(objeto, 'metodo')` |
| Muitas operações que se combinam | Fake |

> [!atencao] Conferir demais
>
> Um teste que exige "chamou A, depois B com estes três parâmetros, depois C" quebra a cada melhoria, mesmo com o resultado certo. Confira **o que saiu**. Espie só o que é, em si, o resultado: um e-mail enviado, uma cobrança feita.
