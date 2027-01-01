> [!definicao]
>
> Os métodos do dia a dia, com o **resultado ao lado**. Cada linha foi executada.

> [!analogia] O quadro de ferramentas da oficina
>
> Cada ferramenta pendurada no seu lugar, com o **contorno desenhado** na parede. Você não lê o manual do alicate: bate o olho, pega e volta ao trabalho.

```animacao
quadro-da-oficina-js
```

## Textos

```js cola
'uva'.length                            // → 3
'uva'.at(-1)                            // → 'a'
'Uva'.toUpperCase()                     // → 'UVA'
'  uva '.trim()                         // → 'uva'
'casquinha'.includes('quin')            // → true
'casquinha'.startsWith('cas')           // → true
'casquinha'.indexOf('q')                // → 3
'casquinha'.slice(0, 3)                 // → 'cas'
'casquinha'.slice(-3)                   // → 'nha'
'a-b-a'.replace('a', 'x')               // → 'x-b-a'
'a-b-a'.replaceAll('a', 'x')            // → 'x-b-x'
'uva,coco'.split(',')                   // → [ 'uva', 'coco' ]
'7'.padStart(3, '0')                    // → '007'
'ab'.repeat(2)                          // → 'abab'
[...'sol']                              // → [ 's', 'o', 'l' ]
'á'.localeCompare('b', 'pt-BR')         // → -1
'ação'.normalize('NFD').replace(/\p{M}/gu, '') // → 'acao'
```

## Listas: criar e ler

```js cola
Array.from({ length: 3 }, (_, i) => i)  // → [ 0, 1, 2 ]
new Array(3).fill(0)                    // → [ 0, 0, 0 ]
Array.isArray([])                       // → true
[5, 6, 7].at(-1)                        // → 7
[5, 6, 7].includes(6)                   // → true
[5, 6, 7].indexOf(9)                    // → -1
[5, 6, 7].slice(1)                      // → [ 6, 7 ]
[1, 2].concat([3])                      // → [ 1, 2, 3 ]
[...new Set([1, 1, 2])]                 // → [ 1, 2 ]
['uva', 'coco'].join(' e ')             // → 'uva e coco'
```

## Listas: transformar

```js cola
[1, 2, 3].map((n) => n * 2)             // → [ 2, 4, 6 ]
[1, 2, 3].filter((n) => n > 1)          // → [ 2, 3 ]
[1, 2, 3].reduce((t, n) => t + n, 0)    // → 6
[1, 2, 3].find((n) => n > 1)            // → 2
[1, 2, 3].findIndex((n) => n > 1)       // → 1
[1, 2, 3].findLast((n) => n < 3)        // → 2
[1, 2, 3].some((n) => n > 2)            // → true
[1, 2, 3].every((n) => n > 2)           // → false
[[1], [2, [3]]].flat()                  // → [ 1, 2, [ 3 ] ]
[1, 2].flatMap((n) => [n, n])           // → [ 1, 1, 2, 2 ]
[10, 9, 1].toSorted((a, b) => a - b)    // → [ 1, 9, 10 ]
[1, 2, 3].toReversed()                  // → [ 3, 2, 1 ]
[1, 2, 3].with(1, 9)                    // → [ 1, 9, 3 ]
[1, 2, 3].toSpliced(1, 1)               // → [ 1, 3 ]
```

## Listas: mudam o original

| Método | Faz | Devolve |
| --- | --- | --- |
| `push(x)`, `unshift(x)` | Põe no fim, no começo | O novo tamanho |
| `pop()`, `shift()` | Tira do fim, do começo | O que saiu |
| `splice(i, quantos, ...novos)` | Tira e põe no meio | Lista do que saiu |
| `sort()`, `reverse()`, `fill()` | Ordena, inverte, preenche | A mesma lista |

## Objetos

```js cola
Object.keys({ a: 1, b: 2 })             // → [ 'a', 'b' ]
Object.values({ a: 1, b: 2 })           // → [ 1, 2 ]
Object.entries({ a: 1, b: 2 })          // → [ [ 'a', 1 ], [ 'b', 2 ] ]
Object.fromEntries([['a', 1]])          // → { a: 1 }
({ ...{ a: 1, b: 2 }, b: 3 })           // → { a: 1, b: 3 }
'a' in { a: 1 }                         // → true
Object.hasOwn({ a: 1 }, 'toString')     // → false
Object.keys({}).length === 0            // → true
structuredClone({ a: [1] })             // → { a: [ 1 ] }
JSON.stringify({ a: [1, null] })        // → '{"a":[1,null]}'
```

Ordenar por dois critérios, e agrupar:

```js cola
[{ n: 'b', p: 1 }, { n: 'a', p: 1 }].toSorted((x, y) => x.p - y.p || x.n.localeCompare(y.n)).map((x) => x.n) // → [ 'a', 'b' ]
Object.keys(Object.groupBy([1, 2, 3], (n) => (n % 2 ? 'ímpar' : 'par'))) // → [ 'ímpar', 'par' ]
Math.max(...[3, 9, 4])                  // → 9
```

## Map e Set

| Quero | `Map` | `Set` |
| --- | --- | --- |
| Pôr | `m.set('uva', 8)` | `s.add('uva')` |
| Ler, ver se tem | `m.get('uva')`, `m.has('uva')` | `s.has('uva')` |
| Tirar | `m.delete('uva')` | `s.delete('uva')` |
| Quantos | `m.size` | `s.size` |
| Percorrer | `for (const [k, v] of m)` | `for (const v of s)` |
| Em comum, juntos | | `a.intersection(b)`, `a.union(b)` |

> [!atencao] sort sem função ordena como texto
>
> `[10, 9, 1].sort()` dá `[1, 10, 9]`, porque compara `'10'` com `'9'` letra por letra. Para números, sempre `(a, b) => a - b`.
