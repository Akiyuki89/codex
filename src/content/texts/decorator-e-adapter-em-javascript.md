> [!definicao]
>
> Os dois padrões **embrulham** algo que já existe, sem alterá-lo. **Decorator** mantém o formato e **acrescenta** um comportamento. **Adapter** mantém o comportamento e **muda o formato**.

> [!analogia] A capinha e o adaptador
>
> A **capinha** do celular não muda nenhum botão: ele só passou a resistir a quedas (decorator). O **adaptador de tomada** não melhora nada: só faz o plugue importado caber na parede (adapter).

```animacao
capinha-e-adaptador-js
```

## Decorator: acrescentar em volta

```js decorator.js
const comAviso = (nome, f) => (...args) => {
  console.log(`→ ${nome}(${args.join(', ')})`)
  const r = f(...args)
  console.log(`← ${r}`)
  return r
}

const total = (bolas, preco) => bolas * preco
const totalComAviso = comAviso('total', total)

totalComAviso(2, 8)
```

O resultado:

```text saída
→ total(2, 8)
← 16
```

`total` continua sendo só uma conta. O aviso foi posto **em volta** e serve para qualquer função.

## Empilhar

```js pilha.js
const comCache = (f) => {
  const guardado = new Map()
  return (x) => {
    if (!guardado.has(x)) guardado.set(x, f(x))
    return guardado.get(x)
  }
}
const contando = (f) => {
  const g = (x) => {
    g.vezes++
    return f(x)
  }
  g.vezes = 0
  return g
}

const caro = contando((n) => n ** 2)
const rapido = comCache(caro)
rapido(9)
rapido(9)
rapido(9)
console.log('a conta cara rodou', caro.vezes, 'vez')
```

O resultado:

```text saída
a conta cara rodou 1 vez
```

A ordem importa. Com o contador **por fora** do cache, ele marcaria 3.

## Adapter: mudar o formato

O seu programa espera `{ nome, preco }`. O fornecedor manda outra coisa:

```js adapter.js
const fornecedor = {
  fetchProducts: () => [{ product_name: 'Uva', price_cents: 850 }],
}

const adaptar = (api) => ({
  listar: () =>
    api.fetchProducts().map((p) => ({ nome: p.product_name, preco: p.price_cents / 100 })),
})

const catalogo = adaptar(fornecedor)
console.log(catalogo.listar())
```

O resultado:

```text saída
[ { nome: 'Uva', preco: 8.5 } ]
```

O resto do programa só conhece `listar()`, `nome` e `preco`. Trocou o fornecedor? Escreva outro adaptador, e **mais nada muda**.

| | Decorator | Adapter |
| --- | --- | --- |
| Formato por fora | Igual | Diferente |
| Comportamento | Com algo a mais | Igual |
| Motivo | Medir, guardar, tentar de novo | Encaixar duas peças |

> [!nao] E o @ antes da classe?
>
> A linguagem está ganhando uma escrita própria, `@decorator`, para classes e métodos. A ideia é a mesma: uma função que embrulha.

> [!atencao] Perder o this
>
> Ao embrulhar um **método** com seta, o `this` não chega lá dentro. Use `function (...args) { return f.apply(this, args) }`.
