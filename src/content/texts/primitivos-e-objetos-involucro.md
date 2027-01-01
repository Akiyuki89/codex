> [!definicao]
>
> **Primitivo** é um valor inteiro em si mesmo, sem partes para mexer: um número, um texto, um sim ou não. **Objeto** é uma coisa composta, com propriedades. O **invólucro** é o embrulho temporário que a linguagem usa para dar métodos a um primitivo.

> [!analogia] A luva da cozinha
>
> Uma bola de sorvete não tem alça. Para levá-la até o copo, a Bia usa a **colher**: pega, leva, solta e guarda. Você nunca viu a colher no seu copo. Quando você escreve `'uva'.toUpperCase()`, a linguagem faz igual: pega uma "colher" com alças, usa e **joga fora**.

```animacao
colher-temporaria-js
```

## Os sete primitivos

| Tipo | Exemplo |
| --- | --- |
| `string` | `'uva'` |
| `number` | `8.5` |
| `bigint` | `90n` |
| `boolean` | `true` |
| `undefined` | `undefined` |
| `null` | `null` |
| `symbol` | `Symbol('id')` |

Listas, funções, datas, mapas e `{ }` são todos **objetos**.

## O embrulho que você não vê

```js embrulho.js
const sabor = 'uva'
console.log(sabor.length)

sabor.preco = 8
console.log(sabor.preco)
```

O resultado:

```text saída
3
undefined
```

A linha `sabor.preco = 8` não deu erro e também **não guardou nada**. O preço foi anotado no embrulho, que foi para o lixo logo depois. No modo estrito, a mesma linha vira um erro:

```js estrito.cjs
'use strict'
const sabor = 'uva'
sabor.preco = 8
```

O resultado:

```text saída
TypeError: Cannot create property 'preco' on string 'uva'
```

## Por que não criar com new

Dá para pedir o embrulho de propósito, e isso só traz problema:

```js involucro.js
const normal = 'uva'
const embrulhado = new String('uva')

console.log(typeof normal, typeof embrulhado)
console.log(normal === embrulhado)

const fechado = new Boolean(false)
console.log(fechado ? 'aberto' : 'fechado')
```

O resultado:

```text saída
string object
false
aberto
```

A última linha é a mais perigosa. O embrulho **guarda** `false`, mas é um objeto, e todo objeto conta como verdadeiro.

## Com e sem new: muda tudo

| Escrita | Devolve | Uso |
| --- | --- | --- |
| `String(8)` | O texto `'8'` | Converter. **Use** |
| `new String(8)` | Um objeto embrulho | Nunca |
| `Number('8')` | O número `8` | Converter. **Use** |
| `new Number('8')` | Um objeto embrulho | Nunca |

> [!atencao] null e undefined não têm colher
>
> Por isso `null.length` dá erro: não há invólucro para eles. Todos os outros primitivos aceitam o ponto.
