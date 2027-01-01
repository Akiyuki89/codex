> [!definicao]
>
> Um **teste unitário** confere **um pedaço pequeno**, sozinho. Ferramentas como **Vitest**, **Jest** e **Mocha** procuram os arquivos de teste, rodam todos e mostram o que passou.

> [!analogia] O provador oficial
>
> Ele recebe uma colher de **cada** sabor, com uma ficha: "uva: deve ser roxo e doce". Prova, marca certo ou errado, passa ao próximo. Não prova a loja inteira: prova **uma colher**.

```animacao
provador-oficial-js
```

## O primeiro

```js preco.js
export function preco(bolas, { calda = false } = {}) {
  if (bolas < 1) throw new RangeError('pelo menos uma bola')
  return bolas * 8 + (calda ? 2 : 0)
}
```

```js preco.test.js
import { describe, expect, test } from 'vitest'
import { preco } from './preco.js'

describe('preço do sorvete', () => {
  test('cada bola custa 8', () => {
    expect(preco(2)).toBe(16)
  })

  test('calda acrescenta 2', () => {
    expect(preco(1, { calda: true })).toBe(10)
  })

  test('recusa zero bolas', () => {
    expect(() => preco(0)).toThrow('pelo menos uma bola')
  })
})
```

```text npx vitest run
 ✓ preco.test.js > preço do sorvete > cada bola custa 8
 ✓ preco.test.js > preço do sorvete > calda acrescenta 2
 ✓ preco.test.js > preço do sorvete > recusa zero bolas

 Test Files  1 passed (1)
      Tests  3 passed (3)
```

Repare no último: para conferir um erro, entregue uma **função** ao `expect`. Chamando direto, o erro explodiria antes de ser conferido.

## Quando falha

```js falha.js
import { expect, test } from 'vitest'

test('pedido do Léo', () => {
  const pedido = { sabor: 'uva', bolas: 2 }
  expect(pedido).toEqual({ sabor: 'uva', bolas: 3 })
})
```

```text saída
AssertionError: expected { sabor: 'uva', bolas: 2 } to deeply equal { sabor: 'uva', bolas: 3 }

- Expected
+ Received

  {
-   "bolas": 3,
+   "bolas": 2,
    "sabor": "uva",
  }
```

O relatório mostra o esperado com `-` e o recebido com `+`.

## As conferências de todo dia

| Conferir | Escreva |
| --- | --- |
| Número, texto, verdadeiro | `toBe(16)` |
| Objetos e listas, pelo conteúdo | `toEqual({ ... })` |
| Só algumas propriedades | `toMatchObject({ sabor: 'uva' })` |
| Está na lista | `toContain('uva')` |
| Conta com vírgula | `toBeCloseTo(0.3)` |
| Lança erro | `toThrow('texto')` |
| O contrário | `.not.toBe(...)` |

## A mesma prova, vários casos

```js
test.each([
  [1, 8],
  [2, 16],
  [5, 40],
])('%i bolas custam %i', (bolas, esperado) => {
  expect(preco(bolas)).toBe(esperado)
})
```

## Qual ferramenta

| | Quando |
| --- | --- |
| **Vitest** | Projeto novo; quem já usa Vite; TypeScript e ES Modules sem configurar |
| **Jest** | Projeto que já o usa; React Native |
| **Mocha** com **Chai** | Projetos mais antigos: um roda, o outro confere |
| `node:test` | Bibliotecas e scripts: já vem com o Node.js |

Trocar de Jest para Vitest costuma ser mudar o `import` e `jest.fn` por `vi.fn`.

> [!atencao] Testes que se ajudam
>
> Se o teste B só passa depois do A, um dia alguém roda o B sozinho e ele falha. Crie o que precisa **dentro** de cada um, ou em `beforeEach`. Cuidado com listas declaradas lá em cima, no arquivo, e mudadas por vários testes.
