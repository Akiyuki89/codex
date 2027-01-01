> [!definicao]
>
> Nem sempre você digita a lista item por item. Às vezes precisa de **dez zeros**, dos **números de 1 a 30** ou de transformar outra coisa em lista. Para isso há ferramentas prontas.

> [!analogia] A forma de gelo
>
> `new Array(3)` é uma **forma de gelo vazia**: três espaços, nenhum gelo. Se você pedir "sirva cada gelo", não sai nada. `Array.from` é a máquina que **enche** a forma: diga quantos e como é cada um, e ela entrega pronto.

```animacao
forma-de-gelo-js
```

## Colchetes resolvem quase tudo

```js
const vazia = []
const sabores = ['uva', 'coco']
```

## Fabricar com Array.from

```js fabricar.js
const ate5 = Array.from({ length: 5 }, (_, i) => i + 1)
console.log(ate5)

const mesas = Array.from({ length: 3 }, (_, i) => ({ mesa: i + 1, livre: true }))
console.log(mesas)
```

O resultado:

```text saída
[ 1, 2, 3, 4, 5 ]
[
  { mesa: 1, livre: true },
  { mesa: 2, livre: true },
  { mesa: 3, livre: true }
]
```

Leia assim: "faça uma lista de **5**, e cada item é **a posição mais 1**". O `_` é um nome para o valor que não interessa.

## Transformar outra coisa em lista

```js transformar.js
console.log(Array.from('Bia'))
console.log(Array.from(new Set(['uva', 'uva', 'coco'])))
console.log([...'Bia'])
```

O resultado:

```text saída
[ 'B', 'i', 'a' ]
[ 'uva', 'coco' ]
[ 'B', 'i', 'a' ]
```

No navegador, `Array.from(document.querySelectorAll('li'))` dá à lista de elementos todos os métodos que ela não tem.

## fill: o mesmo em todas

```js fill.js
console.log(new Array(4).fill(0))

const grade = new Array(2).fill([])
grade[0].push('x')
console.log(grade)
```

O resultado:

```text saída
[ 0, 0, 0, 0 ]
[ [ 'x' ], [ 'x' ] ]
```

Surpresa na segunda: pusemos o `x` em **uma** linha, e apareceu nas duas. `fill` não fez duas listas: repetiu o **mesmo endereço**. Para objetos e listas, fabrique um novo por vez:

```js grade.js
const grade = Array.from({ length: 2 }, () => [])
grade[0].push('x')
console.log(grade)
```

O resultado:

```text saída
[ [ 'x' ], [] ]
```

## Os buracos

```js buracos.js
const forma = new Array(3)
console.log(forma, forma.length)
console.log(forma.map(() => 'gelo'))
console.log([...forma].map(() => 'gelo'))
```

O resultado:

```text saída
[ <3 empty items> ] 3
[ <3 empty items> ]
[ 'gelo', 'gelo', 'gelo' ]
```

`<3 empty items>` são buracos: a posição existe no tamanho, e não há nada nela. O `map` **pula** buracos, e por isso não serviu gelo nenhum.

| Escrita | Resultado |
| --- | --- |
| `new Array(3)` | 3 buracos |
| `new Array(1, 2)` | `[1, 2]` |
| `Array.of(3)` | `[3]` |
| `Array.from({ length: 3 })` | `[undefined, undefined, undefined]` |

> [!atencao] Um número só muda tudo
>
> `new Array(3)` dá três buracos, e `new Array('3')` dá uma lista com um texto. Evite o construtor: colchetes e `Array.from` nunca surpreendem.
