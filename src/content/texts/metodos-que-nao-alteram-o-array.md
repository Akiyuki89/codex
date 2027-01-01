> [!definicao]
>
> Alguns métodos antigos **mexem na própria lista**: `sort`, `reverse`, `splice`. Desde 2023 cada um tem um irmão que começa com **`to`** e devolve **outra lista**, pronta, sem tocar na primeira.

> [!analogia] Riscar o original ou tirar cópia
>
> O cardápio do dia está pregado na parede. Para testar uma ordem diferente, você pode **riscar o da parede**, e todo mundo vê a bagunça. Ou pode **tirar uma cópia**, rabiscar à vontade e, se ficar bom, trocar. Os métodos com `to` já entregam a cópia rabiscada.

```animacao
copia-do-cardapio-js
```

## Os pares

| Mexe na lista | Devolve outra |
| --- | --- |
| `sort(f)` | `toSorted(f)` |
| `reverse()` | `toReversed()` |
| `splice(i, n, ...x)` | `toSpliced(i, n, ...x)` |
| `lista[i] = v` | `with(i, v)` |
| `push(x)` | `[...lista, x]` |
| `unshift(x)` | `[x, ...lista]` |

```js pares.js
const sabores = ['uva', 'coco', 'menta']

console.log(sabores.toReversed())
console.log(sabores.toSpliced(1, 1, 'figo', 'mel'))
console.log(sabores.with(0, 'manga'))
console.log('original:', sabores)
```

O resultado:

```text saída
[ 'menta', 'coco', 'uva' ]
[ 'uva', 'figo', 'mel', 'menta' ]
[ 'manga', 'coco', 'menta' ]
original: [ 'uva', 'coco', 'menta' ]
```

## Por que isso importa

Quando duas partes do programa olham para a **mesma lista**, uma mudança aparece nas duas:

```js duas.js
const pedidos = ['Ana', 'Rui', 'Eva']

function painelDoUltimo(lista) {
  return lista.reverse()[0]
}

console.log('Último:', painelDoUltimo(pedidos))
console.log('Próximo a atender:', pedidos[0])
```

O resultado:

```text saída
Último: Eva
Próximo a atender: Eva
```

A função do painel só queria **olhar** o último, e sem querer inverteu a fila. Ana, a primeira a chegar, foi para o fim. Com `toReversed`, ou `at(-1)`, nada disso acontece.

Em bibliotecas de tela como o React há mais um motivo: elas comparam **endereços** para saber se algo mudou. Lista mexida no lugar tem o mesmo endereço, e a tela não se atualiza.

## A diferença do splice

```js diferenca.js
const a = ['uva', 'coco']
const b = ['uva', 'coco']

console.log('splice devolve:', a.splice(0, 1))
console.log('toSpliced devolve:', b.toSpliced(0, 1))
```

O resultado:

```text saída
splice devolve: [ 'uva' ]
toSpliced devolve: [ 'coco' ]
```

Cuidado ao trocar um pelo outro: `splice` devolve **o que tirou**, e `toSpliced`, **como ficou**.

> [!nao] with recusa posição que não existe
>
> `lista.with(9, 'x')` em uma lista de três itens dá `RangeError`. Já `lista[9] = 'x'` criaria uma lista com buracos, em silêncio.

> [!atencao] A cópia é rasa
>
> Os objetos de dentro continuam sendo **os mesmos**. `lista.toReversed()[0].preco = 5` altera o objeto que está nas duas listas.
