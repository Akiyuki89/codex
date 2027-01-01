> [!definicao]
>
> Comparar dois objetos com `===` **não olha o conteúdo**. A pergunta que o JavaScript responde é "são a mesma coisa na memória?", e não "têm o mesmo recheio?".

> [!analogia] Dois copos iguais
>
> Dois clientes pedem copo de uva com calda. Os copos são **idênticos**. Mas, se o Léo morder o dele, o da Ana continua inteiro: são **dois copos**. O `===` pergunta "é o mesmo copo?". Quem quer saber "têm a mesma coisa dentro?" precisa olhar colher por colher.

```animacao
dois-copos-iguais-js
```

## O susto

```js susto.js
console.log([1, 2] === [1, 2])
console.log({ sabor: 'uva' } === { sabor: 'uva' })

const a = { sabor: 'uva' }
const b = a
console.log(a === b)
```

O resultado:

```text saída
false
false
true
```

Cada `[ ]` e cada `{ }` cria um copo **novo**. Por isso os dois primeiros são falsos.

## Comparar listas de valores

```js listas.js
const iguais = (a, b) => a.length === b.length && a.every((item, i) => item === b[i])

console.log(iguais(['uva', 'coco'], ['uva', 'coco']))
console.log(iguais(['uva', 'coco'], ['coco', 'uva']))
```

O resultado:

```text saída
true
false
```

Primeiro o tamanho, depois item por item. A ordem conta. Se para você ela não importa, ordene as duas antes.

## Comparar objetos com outros dentro

No Node.js há uma função pronta, que desce até o fundo:

```js fundo.js
import { isDeepStrictEqual } from 'node:util'

const p1 = { cliente: 'Léo', itens: [{ sabor: 'uva', bolas: 2 }] }
const p2 = { itens: [{ sabor: 'uva', bolas: 2 }], cliente: 'Léo' }

console.log(isDeepStrictEqual(p1, p2))
```

```text saída
true
```

No navegador, bibliotecas pequenas como `fast-deep-equal` fazem o mesmo. Em testes, é o `toEqual` do Vitest e do Jest.

## O atalho do JSON, e onde ele falha

```js atalho.js
const json = (v) => JSON.stringify(v)

console.log(json({ a: 1, b: 2 }) === json({ a: 1, b: 2 }))
console.log(json({ a: 1, b: 2 }) === json({ b: 2, a: 1 }))
console.log(json({ a: undefined }) === json({}))
```

O resultado:

```text saída
true
false
true
```

A segunda deu falso só porque a **ordem** mudou. A terceira deu verdadeiro para objetos **diferentes**. Serve para um teste rápido, não para uma regra de negócio.

| Comparar | Use |
| --- | --- |
| Números, textos | `===` |
| "É o mesmo objeto?" | `===` |
| Listas de valores | Tamanho + `every` |
| Objetos aninhados | `isDeepStrictEqual` ou biblioteca |
| Duas pessoas do banco | Só o `id`: `a.id === b.id` |

> [!atencao] Quase sempre o id resolve
>
> Antes de comparar vinte campos, pense: o que faz dois pedidos serem **o mesmo pedido**? Em geral é o número dele. Comparar só isso é mais rápido e mais certo.
