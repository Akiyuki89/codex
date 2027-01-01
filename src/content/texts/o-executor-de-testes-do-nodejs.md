> [!definicao]
>
> O Node.js já traz um **executor de testes**: o módulo **`node:test`** para escrever e o comando **`node --test`** para rodar. Não há nada para instalar.

> [!analogia] O forno que já veio na cozinha
>
> Você ia comprar um forno novo. Mas o apartamento **já tem um**. Não tem as luzinhas do importado, e assa o bolo do mesmo jeito. Para muitos bolos, é mais do que suficiente.

```animacao
forno-da-cozinha-js
```

## Escrever

```js preco.js
export const preco = (bolas) => bolas * 8
```

```js preco.test.js
import assert from 'node:assert/strict'
import { describe, it } from 'node:test'
import { preco } from './preco.js'

describe('preço', () => {
  it('cada bola custa 8', () => {
    assert.equal(preco(2), 16)
  })

  it('compara objetos pelo conteúdo', () => {
    assert.deepEqual({ a: [1, 2] }, { a: [1, 2] })
  })

  it('espera um erro', () => {
    assert.throws(() => JSON.parse('{uva}'), SyntaxError)
  })
})
```

```text node --test
▶ preço
  ✔ cada bola custa 8
  ✔ compara objetos pelo conteúdo
  ✔ espera um erro
✔ preço
✔ avisa depois de um minuto, sem esperar um minuto
ℹ tests 4
ℹ suites 1
ℹ pass 4
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
```

Ele achou sozinho os arquivos terminados em `.test.js`.

## Espiões e relógio falso

```js relogio.test.js
import assert from 'node:assert/strict'
import { mock, test } from 'node:test'

test('avisa depois de um minuto, sem esperar um minuto', () => {
  mock.timers.enable({ apis: ['setTimeout'] })
  const avisar = mock.fn()

  setTimeout(avisar, 60_000)
  mock.timers.tick(59_999)
  assert.equal(avisar.mock.callCount(), 0)

  mock.timers.tick(1)
  assert.equal(avisar.mock.callCount(), 1)
  mock.timers.reset()
})
```

O resultado:

```text saída
✔ avisa depois de um minuto, sem esperar um minuto
```

## Opções que você vai usar

| Comando | Faz |
| --- | --- |
| `node --test --watch` | Roda de novo a cada mudança |
| `node --test --test-name-pattern=preço` | Só os que têm esse nome |
| `node --test --experimental-test-coverage` | Mostra a cobertura |
| `it.only`, `it.skip`, `it.todo` | Só este, pular este, lembrar de escrever |

## Comparado ao Vitest

| | `node:test` | Vitest |
| --- | --- | --- |
| Instalação | Nenhuma | Um pacote |
| Testar componentes de tela | Com esforço | Pronto |
| JSX e recursos do Vite | Não | Sim |
| Mensagens de diferença | Simples | Mais detalhadas |

> [!atencao] assert sem o strict
>
> `node:assert` puro compara com `==`: `assert.equal(1, '1')` **passa**. Importe sempre de **`node:assert/strict`**.
