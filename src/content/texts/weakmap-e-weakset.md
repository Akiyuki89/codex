> [!definicao]
>
> Um `Map` comum **segura** as suas chaves: enquanto ele existir, elas não saem da memória. O **`WeakMap`** segura de leve: se ninguém mais usa o objeto, ele é descartado, e a anotação vai junto. O **`WeakSet`** faz o mesmo, só com a presença.

> [!analogia] O crachá do visitante
>
> Na recepção, um caderno guarda anotações sobre visitantes. No caderno comum, a página do visitante fica **para sempre**, mesmo que ele nunca volte, e um dia o caderno não cabe na gaveta. No caderno fraco, a anotação está **presa ao crachá**: a pessoa foi embora, o crachá some, e a anotação some com ele.

```animacao
cracha-do-visitante-js
```

## Como se usa

```js usar.js
const anotacoes = new WeakMap()

let leo = { nome: 'Léo' }
anotacoes.set(leo, { visitas: 3 })

console.log(anotacoes.get(leo))
console.log(anotacoes.has({ nome: 'Léo' }))
```

O resultado:

```text saída
{ visitas: 3 }
false
```

Parece um `Map`, com menos botões: só `get`, `set`, `has` e `delete`.

## Ver a diferença na memória

Vamos guardar objetos grandes, soltá-los e pedir ao Node.js que faça a limpeza:

```js memoria.js
const mb = () => Math.round(process.memoryUsage().heapUsed / 1e6)

function encher(colecao) {
  for (let i = 0; i < 100; i++) colecao.set({ i }, new Array(100_000).fill(i))
  gc()
  return mb()
}

const comum = new Map()
console.log('Map ainda segura mais de 50 MB?', encher(comum) > 50)
comum.clear()

const fraco = new WeakMap()
console.log('WeakMap segura mais de 50 MB?', encher(fraco) > 50)
```

```bash
node --expose-gc memoria.js
```

```text saída
Map ainda segura mais de 50 MB? true
WeakMap segura mais de 50 MB? false
```

Ninguém mais tinha as chaves. O `Map` guardou tudo assim mesmo. O `WeakMap` deixou ir.

## Por que não dá para percorrer

```js percorrer.js
const w = new WeakMap([[{}, 1]])
console.log(w.size)
for (const x of w) console.log(x)
```

O resultado:

```text saída
undefined
TypeError: w is not iterable
```

Os itens podem sumir a qualquer momento, quando a limpeza passar. Uma contagem estaria errada no instante seguinte, então a linguagem nem oferece.

## Para que serve

| Uso | Como |
| --- | --- |
| Anotar algo sobre um elemento da página | Chave: o elemento. Saiu da tela, a anotação some |
| Guardar um resultado caro por objeto | Chave: o objeto de entrada |
| Marcar o que já foi visitado | `WeakSet` com os objetos vistos |

```js resultado.js
const guardado = new WeakMap()

function total(pedido) {
  if (!guardado.has(pedido)) {
    console.log('(calculando)')
    guardado.set(pedido, pedido.itens.reduce((a, b) => a + b, 0))
  }
  return guardado.get(pedido)
}

const p = { itens: [8, 9] }
total(p)
console.log(total(p))
```

O resultado:

```text saída
(calculando)
17
```

> [!atencao] Texto e número não servem de chave
>
> `new WeakMap().set('leo', 1)` dá erro. Um texto não "deixa de ser usado": ele pode ser escrito de novo a qualquer hora. Para essas chaves, use `Map` e limpe você mesmo.
