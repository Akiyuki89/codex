> [!definicao]
>
> São métodos do `Set` que **comparam duas coleções**: o que há em comum, o que falta em uma, tudo somado. Chegaram à linguagem em 2025.

> [!analogia] Dois cardápios na mesa
>
> A loja da Bia e a do Léo vão se juntar. Com os dois cardápios lado a lado, surgem as perguntas: quais sabores **as duas** têm? O que **só a Bia** tem? Como fica o **cardápio completo**? Cada pergunta é um método.

```animacao
dois-cardapios-js
```

## As quatro operações

```js quatro.js
const bia = new Set(['uva', 'coco', 'menta'])
const leo = new Set(['coco', 'figo'])

console.log('juntos:      ', bia.union(leo))
console.log('em comum:    ', bia.intersection(leo))
console.log('só na Bia:   ', bia.difference(leo))
console.log('não em comum:', bia.symmetricDifference(leo))
```

O resultado:

```text saída
juntos:       Set(4) { 'uva', 'coco', 'menta', 'figo' }
em comum:     Set(1) { 'coco' }
só na Bia:    Set(2) { 'uva', 'menta' }
não em comum: Set(3) { 'uva', 'menta', 'figo' }
```

`difference` é a única em que a **ordem importa**: `leo.difference(bia)` daria só o figo.

## As três perguntas

```js perguntas.js
const pedido = new Set(['uva', 'coco'])
const estoque = new Set(['uva', 'coco', 'menta'])

console.log('dá para atender?', pedido.isSubsetOf(estoque))
console.log('cobre o pedido?', estoque.isSupersetOf(pedido))
console.log('nada em comum?', pedido.isDisjointFrom(new Set(['figo'])))
```

O resultado:

```text saída
dá para atender? true
cobre o pedido? true
nada em comum? true
```

## O uso mais comum: o que mudou?

Comparar a lista de ontem com a de hoje aparece em todo lugar: etiquetas de um post, permissões, itens do carrinho.

```js mudou.js
const ontem = new Set(['uva', 'coco'])
const hoje = new Set(['coco', 'figo', 'mel'])

console.log('entraram:', [...hoje.difference(ontem)])
console.log('saíram:  ', [...ontem.difference(hoje)])
```

O resultado:

```text saída
entraram: [ 'figo', 'mel' ]
saíram:   [ 'uva' ]
```

## Com listas comuns

Transforme na hora: `[...new Set(a).intersection(new Set(b))]`. Em navegadores antigos, o mesmo se faz com `filter`:

```js antigo.js
const a = ['uva', 'coco', 'menta']
const b = ['coco', 'figo']

const emB = new Set(b)
console.log(a.filter((x) => emB.has(x)))
console.log(a.filter((x) => !emB.has(x)))
```

O resultado:

```text saída
[ 'coco' ]
[ 'uva', 'menta' ]
```

| Pergunta | Método |
| --- | --- |
| Tudo, sem repetir | `a.union(b)` |
| O que os dois têm | `a.intersection(b)` |
| O que só `a` tem | `a.difference(b)` |
| O que não é comum | `a.symmetricDifference(b)` |
| `a` está todo em `b`? | `a.isSubsetOf(b)` |

> [!atencao] Compara valores, e não recheio
>
> Com objetos dentro, nada é "em comum", a menos que seja **o mesmo** objeto. Compare conjuntos de `id`, e busque os objetos depois.
