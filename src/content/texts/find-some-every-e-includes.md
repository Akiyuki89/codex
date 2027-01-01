> [!definicao]
>
> São métodos de **pergunta**. `find` responde "**qual?**". `some` responde "**há algum?**". `every` responde "**são todos?**". `includes` responde "**este valor está aí?**".

> [!analogia] Perguntas ao ajudante
>
> "Me traz **o primeiro** pote aberto." O ajudante volta com um pote, ou de mãos vazias: `find`. "Tem **algum** pote vencido?" Ele responde sim ou não, e nem olha o resto depois de achar um: `some`. "Estão **todos** fechados?" No primeiro aberto, ele já volta com um não: `every`.

```animacao
perguntas-ao-ajudante-js
```

## As quatro

```js quatro.js
const potes = [
  { sabor: 'uva', bolas: 0 },
  { sabor: 'coco', bolas: 12 },
  { sabor: 'menta', bolas: 5 },
]

console.log(potes.find((p) => p.bolas > 0))
console.log(potes.some((p) => p.bolas === 0))
console.log(potes.every((p) => p.bolas > 0))
console.log(['uva', 'coco'].includes('coco'))
```

O resultado:

```text saída
{ sabor: 'coco', bolas: 12 }
true
false
true
```

| Método | Devolve | Se não achar |
| --- | --- | --- |
| `find(f)` | O item | `undefined` |
| `findIndex(f)` | A posição | `-1` |
| `findLast(f)` | O último que passa | `undefined` |
| `some(f)` | `true` ou `false` | `false` |
| `every(f)` | `true` ou `false` | |
| `includes(v)` | `true` ou `false` | `false` |
| `filter(f)` | **Todos** os que passam | `[]` |

## Eles param cedo

```js cedo.js
const achou = [3, 8, 12, 20].some((n) => {
  console.log('olhando', n)
  return n > 5
})
console.log(achou)
```

O resultado:

```text saída
olhando 3
olhando 8
true
```

Os dois últimos nem foram vistos. `filter(...).length > 0` daria a mesma resposta, percorrendo tudo.

## find pode não achar

```js naoachou.js
const clientes = [{ id: 1, nome: 'Léo' }]

const cliente = clientes.find((c) => c.id === 9)
console.log(cliente?.nome ?? 'Cliente não cadastrado')
```

O resultado:

```text saída
Cliente não cadastrado
```

Sempre pense no caso em que volta `undefined`. Sem o `?.`, a linha quebraria.

## Lista vazia: a resposta estranha

```js vazia.js
console.log([].some((x) => x > 0))
console.log([].every((x) => x > 0))
```

O resultado:

```text saída
false
true
```

Em uma lista vazia, "todos passam" é **verdade**: não há ninguém que reprove. Se o pedido vazio não deve ser aceito, confira também o tamanho: `itens.length > 0 && itens.every(temEstoque)`.

> [!atencao] includes não serve para objetos
>
> `potes.includes({ sabor: 'uva', bolas: 0 })` é sempre falso: o objeto que você escreveu agora é **outro**. Para objetos, pergunte com `some((p) => p.sabor === 'uva')`.
