> [!definicao]
>
> **Achatar** é tirar as listas de dentro das listas. **`flat`** abre os embrulhos. **`flatMap`** transforma cada item e, se o resultado for uma lista, já a abre.

> [!analogia] Caixas dentro de caixas
>
> O fornecedor mandou uma caixa grande com três caixas menores de casquinhas. Para pôr na prateleira, a Bia **abre as menores** e despeja tudo junto. Se ainda houver pacotinhos dentro das menores, ela decide se abre mais um andar.

```animacao
caixas-dentro-de-caixas-js
```

## flat

```js flat.js
const caixas = [['uva', 'coco'], ['menta'], ['figo', ['mel']]]

console.log(caixas.flat())
console.log(caixas.flat(2))
console.log([1, [2, [3, [4]]]].flat(Infinity))
```

O resultado:

```text saída
[ 'uva', 'coco', 'menta', 'figo', [ 'mel' ] ]
[ 'uva', 'coco', 'menta', 'figo', 'mel' ]
[ 1, 2, 3, 4 ]
```

Sem número, abre **um andar**. O `['mel']` estava no segundo, e por isso continuou embrulhado na primeira linha.

## flatMap

Cada pedido tem vários itens. Quero uma lista só com todos eles:

```js flatmap.js
const pedidos = [
  { cliente: 'Léo', itens: ['uva', 'coco'] },
  { cliente: 'Ana', itens: ['menta'] },
]

console.log(pedidos.map((p) => p.itens))
console.log(pedidos.flatMap((p) => p.itens))
```

O resultado:

```text saída
[ [ 'uva', 'coco' ], [ 'menta' ] ]
[ 'uva', 'coco', 'menta' ]
```

O `map` devolveu caixas. O `flatMap` já despejou.

## Transformar e filtrar de uma vez

Devolver `[]` quer dizer "este item não gera nada":

```js filtrar.js
const digitados = ['8', 'abacaxi', '12', '']

const numeros = digitados.flatMap((t) => {
  const n = Number(t)
  return t !== '' && !Number.isNaN(n) ? [n] : []
})

console.log(numeros)
```

O resultado:

```text saída
[ 8, 12 ]
```

Um item pode virar nenhum, um ou vários. Com `map`, é sempre um por um.

| Cada item vira | Use |
| --- | --- |
| Exatamente um | `map` |
| Zero ou um, sem mudar | `filter` |
| Zero, um ou vários | `flatMap` |

> [!atencao] flatMap abre só um andar
>
> Se a sua função devolve uma lista de listas, o segundo andar continua fechado. Nesse caso, `map` seguido de `flat(2)`.
