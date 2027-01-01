> [!definicao]
>
> **TDD** é escrever o teste **antes** do código, em três passos que se repetem: **vermelho** (o teste falha), **verde** (o mínimo para passar), **refatorar** (melhorar sem quebrar).

> [!analogia] Combinar antes de construir
>
> O marceneiro pergunta: "como você vai saber que a mesa ficou boa?". "Não balança, cabem seis, passa na porta." **Só então** ele corta a madeira. Sem isso, entregaria uma mesa linda que não passa na porta.

```animacao
marceneiro-pergunta-antes-js
```

## Três voltas

Queremos uma função que mostra a fila: ninguém, um nome, dois nomes, muitos.

**Volta 1.** O teste vem primeiro, e falha porque a função nem existe:

```js
test('fila vazia', () => expect(fila([])).toBe('ninguém na fila'))

const fila = () => 'ninguém na fila'        // o mínimo para passar
```

Parece trapaça devolver sempre o mesmo texto. É de propósito: o **próximo teste** é que vai exigir mais.

**Volta 2.**

```js
test('uma pessoa', () => expect(fila(['Ana'])).toBe('Ana'))

const fila = (nomes) => nomes[0] ?? 'ninguém na fila'
```

**Volta 3.** Com mais casos, aparece a forma final:

```js fila.js
const lista = new Intl.ListFormat('pt-BR')

export function fila(nomes) {
  if (nomes.length === 0) return 'ninguém na fila'
  if (nomes.length <= 3) return lista.format(nomes)
  return `${nomes.slice(0, 2).join(', ')} e mais ${nomes.length - 2}`
}
```

```js fila.test.js
import { expect, test } from 'vitest'
import { fila } from './fila.js'

test.each([
  [[], 'ninguém na fila'],
  [['Ana'], 'Ana'],
  [['Ana', 'Léo'], 'Ana e Léo'],
  [['Ana', 'Léo', 'Rui'], 'Ana, Léo e Rui'],
  [['Ana', 'Léo', 'Rui', 'Eva'], 'Ana, Léo e mais 2'],
])('%j → %s', (nomes, esperado) => {
  expect(fila(nomes)).toBe(esperado)
})
```

```text npx vitest run
 ✓ fila.test.js > [] → ninguém na fila
 ✓ fila.test.js > ["Ana"] → Ana
 ✓ fila.test.js > ["Ana","Léo"] → Ana e Léo
 ✓ fila.test.js > ["Ana","Léo","Rui"] → Ana, Léo e Rui
 ✓ fila.test.js > ["Ana","Léo","Rui","Eva"] → Ana, Léo e mais 2

 Test Files  1 passed (1)
      Tests  5 passed (5)
```

## O que se ganha

- A função nasce **fácil de usar**: você foi o primeiro cliente.
- Você viu o teste falhar, e sabe que ele **consegue** falhar.
- O código faz só o que foi pedido.

## Quando combina

| Combina | Nem tanto |
| --- | --- |
| Regras, contas, conversões | Explorar uma ideia nova |
| Corrigir um defeito | Ajustar cores e espaços |
| Uma API com contrato claro | Código descartável |

> [!atencao] Pular o vermelho
>
> Se o teste nasce verde, você não sabe se ele funciona ou se está conferindo a coisa errada. Veja-o **falhar pelo motivo certo** antes de escrever o código.
