> [!definicao]
>
> `Array`, `Error` e `Map` são classes como as suas. Você pode escrever `class X extends Map` e ganhar tudo o que elas fazem, mais o que acrescentar.

> [!analogia] Comprar pronto e adaptar
>
> Você pode comprar uma **mochila pronta** e costurar um bolso. Ela já tem alças, zíper e garantia. Mas vem com **tudo**, inclusive o compartimento que você não queria que usassem. Às vezes é melhor pôr a mochila **dentro** de uma caixa sua e mostrar só o que interessa.

```animacao
mochila-com-bolso-js
```

## Error: o caso comum

```js erro.js
class SaborEsgotado extends Error {
  name = 'SaborEsgotado'
  constructor(sabor) {
    super(`Acabou o sabor ${sabor}`)
    this.sabor = sabor
  }
}

try {
  throw new SaborEsgotado('uva')
} catch (e) {
  console.log(`${e}`)
  console.log(e.sabor, e instanceof Error)
}
```

O resultado:

```text saída
SaborEsgotado: Acabou o sabor uva
uva true
```

## Map com um valor padrão

```js contador.js
class Contador extends Map {
  somar(chave) {
    this.set(chave, (this.get(chave) ?? 0) + 1)
    return this
  }
  maisVisto() {
    return [...this].toSorted((a, b) => b[1] - a[1])[0]
  }
}

const votos = new Contador().somar('uva').somar('coco').somar('uva')
console.log(votos.maisVisto(), votos.size)
```

O resultado:

```text saída
[ 'uva', 2 ] 2
```

## Array: surpresa

```js lista.js
class Pedido extends Array {
  total() {
    return this.reduce((s, i) => s + i.preco, 0)
  }
}

const p = Pedido.from([{ preco: 8 }, { preco: 9 }])
console.log(p.total())

const nomes = p.map((i) => i.preco)
console.log(nomes instanceof Pedido, nomes.length)
console.log(new Pedido(3).length)
```

O resultado:

```text saída
17
true 2
3
```

O `map` devolveu outro **Pedido**, só que agora com números dentro: chamar `total()` nele não faz sentido. E `new Pedido(3)` criou três buracos, como faz o `Array`.

Além disso, quem recebe o pedido pode fazer `p.length = 0` ou `p.push('qualquer coisa')`. Você herdou mais de trinta métodos e precisa responder por todos.

## Ter uma lista, em vez de ser uma

```js melhor.js
class Pedido {
  #itens = []
  adicionar(item) {
    this.#itens.push(item)
    return this
  }
  get total() {
    return this.#itens.reduce((s, i) => s + i.preco, 0)
  }
  *[Symbol.iterator]() {
    yield* this.#itens
  }
}

const p = new Pedido().adicionar({ preco: 8 }).adicionar({ preco: 9 })
console.log(p.total, [...p].length)
```

O resultado:

```text saída
17 2
```

Três métodos, todos com sentido. A última função deixa percorrer o pedido com `for...of`.

| Herdar de | Recomendado? |
| --- | --- |
| `Error` | Sim, é o padrão |
| `EventTarget` | Sim, para objetos que avisam |
| `HTMLElement` | Sim, é obrigatório em Web Components |
| `Map`, `Set` | Às vezes, para acrescentar um método |
| `Array` | Quase nunca |

> [!atencao] Transpilar para muito antigo quebra isso
>
> Com alvo ES5, herdar de `Error` e `Array` perde o `instanceof` e os métodos novos. Mais um motivo para não voltar tanto no tempo.
