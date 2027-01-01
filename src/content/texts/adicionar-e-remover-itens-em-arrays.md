> [!definicao]
>
> São os métodos que **mudam a lista no lugar**. Quatro cuidam das pontas: `push`, `pop`, `unshift` e `shift`. O quinto, `splice`, opera no meio.

> [!analogia] A fila do balcão
>
> Chega um cliente e vai para o **fim** da fila: `push`. O último desiste e vai embora: `pop`. O **primeiro** é atendido e sai: `shift`. Uma grávida chega e vai para a **frente**: `unshift`. E se o terceiro da fila quer trocar de lugar com um amigo, alguém precisa abrir espaço **no meio**: `splice`.

```animacao
fila-que-anda-js
```

## As pontas

```js pontas.js
const fila = ['Ana', 'Rui']

fila.push('Eva')
console.log(fila)

fila.unshift('Bia')
console.log(fila)

console.log('saiu do fim:', fila.pop())
console.log('saiu do começo:', fila.shift())
console.log(fila)
```

O resultado:

```text saída
[ 'Ana', 'Rui', 'Eva' ]
[ 'Bia', 'Ana', 'Rui', 'Eva' ]
saiu do fim: Eva
saiu do começo: Bia
[ 'Ana', 'Rui' ]
```

| | Começo | Fim |
| --- | --- | --- |
| Põe | `unshift(x)` | `push(x)` |
| Tira | `shift()` | `pop()` |

Os que **tiram** devolvem o item. Os que **põem** devolvem o novo tamanho.

## O meio: splice

`splice(onde, quantosTirar, ...oQuePor)`. Com um método só, três trabalhos:

```js meio.js
const sabores = ['uva', 'coco', 'menta', 'figo']

const tirados = sabores.splice(1, 2)
console.log('tirou', tirados, '→', sabores)

sabores.splice(1, 0, 'limão')
console.log('pôs    →', sabores)

sabores.splice(0, 1, 'manga')
console.log('trocou →', sabores)
```

O resultado:

```text saída
tirou [ 'coco', 'menta' ] → [ 'uva', 'figo' ]
pôs    → [ 'uva', 'limão', 'figo' ]
trocou → [ 'manga', 'limão', 'figo' ]
```

O segundo número é **quantos** tirar, e não até onde ir. Com `0`, ele só insere.

## Tirar um item que eu conheço

```js tirar.js
const sabores = ['uva', 'coco', 'menta']

const i = sabores.indexOf('coco')
if (i !== -1) sabores.splice(i, 1)
console.log(sabores)

const semMenta = sabores.filter((s) => s !== 'menta')
console.log(semMenta, sabores)
```

O resultado:

```text saída
[ 'uva', 'menta' ]
[ 'uva' ] [ 'uva', 'menta' ]
```

Sem o `if`, um item que não existe daria `-1`, e `splice(-1, 1)` tiraria **o último** da lista.

A segunda forma cria uma lista **nova** e deixa a original em paz. É a preferida em telas feitas com React.

> [!nao] shift em listas enormes
>
> Ao tirar o primeiro, todos os outros andam uma casa. Com cem itens, ninguém nota. Com um milhão, sim. Para filas grandes há uma estrutura própria.

> [!atencao] push devolve número
>
> `const nova = lista.push('x')` guarda o **tamanho**, e não a lista. Depois, `nova.map` dá erro. Use `lista.push('x')` em uma linha só dela.
