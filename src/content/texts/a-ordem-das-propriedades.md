> [!definicao]
>
> Ao percorrer um objeto, as chaves saem em uma ordem **definida**: primeiro as que parecem **números inteiros**, do menor para o maior; depois os **textos**, na ordem em que entraram; por fim os **símbolos**.

> [!analogia] A fila com senha
>
> No posto de saúde há quem tem **senha numerada** e quem não tem. Os numerados são chamados primeiro, por número, não importa a hora em que chegaram. Os outros, por **ordem de chegada**. Quem chega às sete sem senha e vê alguém das nove passar na frente acha injusto, mas a regra estava na parede.

```animacao
fila-com-senha-js
```

## A regra em ação

```js ordem.js
const pote = { uva: 1, 10: 'dez', coco: 2, 2: 'dois' }
pote.abacaxi = 3

console.log(Object.keys(pote))
```

O resultado:

```text saída
[ '2', '10', 'uva', 'coco', 'abacaxi' ]
```

O `2` e o `10` furaram a fila. `uva`, `coco` e `abacaxi` ficaram na ordem de chegada, e **não** em ordem alfabética.

## Onde isso morde

Você recebe clientes já ordenados por nome e guarda em um objeto por `id`:

```js morde.js
const ordenados = [
  { id: 30, nome: 'Ana' },
  { id: 4, nome: 'Bia' },
  { id: 17, nome: 'Léo' },
]

const objeto = Object.fromEntries(ordenados.map((c) => [c.id, c.nome]))
console.log(Object.values(objeto))

const mapa = new Map(ordenados.map((c) => [c.id, c.nome]))
console.log([...mapa.values()])
```

O resultado:

```text saída
[ 'Bia', 'Léo', 'Ana' ]
[ 'Ana', 'Bia', 'Léo' ]
```

O objeto reordenou pelos números. O `Map` respeitou a chegada.

## Detalhes

```js detalhes.js
const o = { b: 1, a: 2 }
o.b = 99
console.log(Object.keys(o))

delete o.b
o.b = 1
console.log(Object.keys(o))

console.log(Object.keys({ '01': 'x', '-1': 'y', 1.5: 'z', 7: 'w' }))
```

O resultado:

```text saída
[ 'b', 'a' ]
[ 'a', 'b' ]
[ '7', '01', '-1', '1.5' ]
```

Mudar o valor **não** muda o lugar. Apagar e pôr de novo manda para o fim. E só inteiros positivos "limpos" furam a fila: `"01"`, `"-1"` e `"1.5"` são textos comuns.

| Precisa de | Use |
| --- | --- |
| Ordem garantida por você | Uma lista |
| Ordem de chegada com busca por chave | `Map` |
| Ordem alfabética na tela | `Object.entries(o).sort(...)` |

> [!atencao] Dois objetos iguais, JSON diferente
>
> `{ a: 1, b: 2 }` e `{ b: 2, a: 1 }` têm o mesmo conteúdo, e `JSON.stringify` dá textos diferentes. Comparar objetos pelo texto do JSON falha por causa da ordem.
