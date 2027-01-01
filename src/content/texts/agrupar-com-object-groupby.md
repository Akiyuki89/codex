> [!definicao]
>
> **Agrupar** é separar uma lista em montes: pedidos por cliente, sabores por tipo, gastos por mês. **`Object.groupBy`** faz isso com uma função que responde "em qual monte este item vai?".

> [!analogia] Separar os talheres
>
> Lavada a louça, tudo está misturado no escorredor. Você pega um por um e decide: colher **aqui**, garfo **ali**, faca **lá**. Não precisou criar as divisórias antes: a primeira colher já **abriu** o monte das colheres.

```animacao
separar-talheres-js
```

## Em uma linha

```js agrupar.js
const pedidos = [
  { cliente: 'Léo', sabor: 'uva', valor: 8 },
  { cliente: 'Ana', sabor: 'coco', valor: 9 },
  { cliente: 'Rui', sabor: 'uva', valor: 16 },
]

const porSabor = Object.groupBy(pedidos, (p) => p.sabor)
console.log(porSabor)
```

O resultado:

```text saída
[Object: null prototype] {
  uva: [
    { cliente: 'Léo', sabor: 'uva', valor: 8 },
    { cliente: 'Rui', sabor: 'uva', valor: 16 }
  ],
  coco: [ { cliente: 'Ana', sabor: 'coco', valor: 9 } ]
}
```

O critério pode ser uma decisão, e não só um campo:

```js faixa.js
const idades = [4, 35, 11, 70, 16]

console.log(Object.groupBy(idades, (i) => (i < 12 ? 'criança' : i < 60 ? 'adulto' : 'idoso')))
```

O resultado:

```text saída
[Object: null prototype] {
  'criança': [ 4, 11 ],
  adulto: [ 35, 16 ],
  idoso: [ 70 ]
}
```

## Contar e somar por monte

Agrupar entrega listas. Se você quer um número por monte, transforme depois:

```js somar.js
const vendas = [
  { sabor: 'uva', valor: 8 },
  { sabor: 'coco', valor: 9 },
  { sabor: 'uva', valor: 16 },
]

const grupos = Object.groupBy(vendas, (v) => v.sabor)
const resumo = Object.entries(grupos).map(([sabor, itens]) => ({
  sabor,
  quantos: itens.length,
  total: itens.reduce((s, v) => s + v.valor, 0),
}))

console.log(resumo)
```

O resultado:

```text saída
[
  { sabor: 'uva', quantos: 2, total: 24 },
  { sabor: 'coco', quantos: 1, total: 9 }
]
```

## Quando a chave não é texto

Em um objeto, toda chave vira texto. `Map.groupBy` preserva o que ela era:

```js mapa.js
const numeros = [1, 2, 3, 4]

const grupos = Map.groupBy(numeros, (n) => n % 2 === 0)
console.log(grupos.get(true), grupos.get(false))
```

O resultado:

```text saída
[ 2, 4 ] [ 1, 3 ]
```

As chaves são `true` e `false` de verdade. Poderiam ser objetos ou datas.

## Antes de 2024

Muito código ainda faz na mão, e convém reconhecer:

```js
const porSabor = pedidos.reduce((montes, p) => {
  ;(montes[p.sabor] ??= []).push(p)
  return montes
}, {})
```

> [!atencao] Monte que não existe é undefined
>
> Se ninguém pediu menta, `porSabor.menta` é `undefined`, e não uma lista vazia. Escreva `porSabor.menta ?? []` antes de percorrer.
