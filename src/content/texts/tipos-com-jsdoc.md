> [!definicao]
>
> **JSDoc** são comentários `/** ... */` com marcas como **`@param`** e **`@returns`**. O editor os lê para completar nomes, explicar e, com **`// @ts-check`**, **apontar erros de tipo**. O arquivo continua sendo JavaScript puro.

> [!analogia] A etiqueta de lavagem
>
> A camiseta é a mesma com ou sem ela. Mas a **etiqueta** avisa: algodão, água fria, não passar. Você não precisa estragar uma para descobrir.

```animacao
etiqueta-de-lavagem-js
```

## Escrever

```js preco.js
// @ts-check

/**
 * Calcula o preço de um sorvete.
 *
 * @param {number} bolas De 1 a 5.
 * @param {{ calda?: boolean }} [opcoes]
 * @returns {number} Em reais.
 */
export function preco(bolas, { calda = false } = {}) {
  return bolas * 8 + (calda ? 2 : 0)
}

preco('2')
preco(1, { caldo: true })
```

```text npx tsc --noEmit --checkJs preco.js
preco.js(14,7): error TS2345: Argument of type 'string' is not assignable to parameter of type 'number'.
preco.js(15,12): error TS2561: Object literal may only specify known properties, but 'caldo' does not exist in type '{ calda?: boolean | undefined; }'. Did you mean to write 'calda'?
```

Um texto no lugar de um número e um nome digitado errado, apontados **sem rodar**. No VS Code, aparecem sublinhados enquanto você digita.

## Dar nome a um tipo

```js
/**
 * @typedef {object} Pedido
 * @property {number} id
 * @property {'aberto' | 'pago'} situacao
 * @property {string[]} sabores
 */

/** @type {Pedido[]} */
const fila = []

/** @param {Pedido} pedido */
const fechar = (pedido) => { pedido.situacao = 'pago' }
```

## As marcas mais usadas

| Marca | Diz |
| --- | --- |
| `@param {tipo} nome` | O que entra |
| `@param {tipo} [nome]` | Opcional |
| `@returns {tipo}` | O que sai |
| `@type {tipo}` | O tipo da variável logo abaixo |
| `@typedef` | Cria um nome para um tipo |
| `@import { Pedido } from './tipos.js'` | Traz um tipo de outro arquivo |
| `@deprecated` | Não use mais: o editor risca o nome |
| `@example` | Um exemplo de uso |

## JSDoc ou TypeScript?

| | JSDoc | TypeScript |
| --- | --- | --- |
| Precisa traduzir | Não | Os tipos precisam ser retirados |
| Escrita | Comprida | Curta |
| Tipos complexos | Cansativo | Natural |
| Bom para | Scripts, bibliotecas pequenas, projetos que já existem | Aplicações |

É também uma ótima **porta de entrada**: ligue em um arquivo, veja o que aparece.

> [!atencao] Comentário que mente
>
> Sem `@ts-check`, ninguém confere. A função muda, a explicação não, e quem lê confia no que já não é verdade. Ligue a conferência, ou não escreva os tipos.
