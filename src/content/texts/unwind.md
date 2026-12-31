> [!definicao]
>
> `$unwind` **abre** uma lista: para cada item, sai uma cópia da ficha com **só aquele item** no lugar da lista.

> [!analogia] Desfazer o pacote de meias
>
> O pacote com três pares vira três pares soltos, **cada um com a etiqueta** do pacote. Só assim dá para separar por cor as meias de vários pacotes.

```animacao
pacote-de-meias-mongodb
```

## Ver acontecer

```js mongosh
db.pedidos.insertMany([
  { _id: 1, cliente: "Ana", itens: [{ p: "Caneca", q: 2, v: 30 }, { p: "Boné", q: 1, v: 50 }] },
  { _id: 2, cliente: "Beto", itens: [{ p: "Caneca", q: 5, v: 30 }] },
  { _id: 3, cliente: "Caio", itens: [] }
]).acknowledged
db.pedidos.aggregate([{ $unwind: "$itens" }])
```

O resultado:

```text resposta
[
  { _id: 1, cliente: 'Ana', itens: { p: 'Caneca', q: 2, v: 30 } },
  { _id: 1, cliente: 'Ana', itens: { p: 'Boné', q: 1, v: 50 } },
  { _id: 2, cliente: 'Beto', itens: { p: 'Caneca', q: 5, v: 30 } }
]
```

Dois pedidos viraram três fichas. E o pedido do **Caio sumiu**: a lista dele era vazia.

## O produto mais vendido

```js mongosh
db.pedidos.aggregate([
  { $unwind: "$itens" },
  { $group: { _id: "$itens.p", unidades: { $sum: "$itens.q" }, valor: { $sum: { $multiply: ["$itens.q", "$itens.v"] } } } },
  { $sort: { unidades: -1 } }
])
```

O resultado:

```text resposta
[
  { _id: 'Caneca', unidades: 7, valor: 210 },
  { _id: 'Boné', unidades: 1, valor: 50 }
]
```

Sem o `$unwind`, não haveria como agrupar por algo que está **dentro** da lista.

## Manter quem tem lista vazia

```js mongosh
db.pedidos.aggregate([
  { $unwind: { path: "$itens", includeArrayIndex: "posicao", preserveNullAndEmptyArrays: true } },
  { $project: { cliente: 1, posicao: 1, produto: "$itens.p" } }
])
```

O resultado:

```text resposta
[
  { _id: 1, cliente: 'Ana', posicao: Long('0'), produto: 'Caneca' },
  { _id: 1, cliente: 'Ana', posicao: Long('1'), produto: 'Boné' },
  { _id: 2, cliente: 'Beto', posicao: Long('0'), produto: 'Caneca' },
  { _id: 3, cliente: 'Caio', posicao: null }
]
```

`preserveNullAndEmptyArrays` segura o Caio. `includeArrayIndex` diz a posição, a partir do zero.

## Quando não usar

Para uma conta **dentro da própria ficha**, abrir e juntar de novo é trabalho dobrado:

```js mongosh
db.pedidos.aggregate([
  { $project: { cliente: 1, total: { $sum: { $map: { input: "$itens", in: { $multiply: ["$$this.q", "$$this.v"] } } } } } }
])
```

O resultado:

```text resposta
[
  { _id: 1, cliente: 'Ana', total: 110 },
  { _id: 2, cliente: 'Beto', total: 150 },
  { _id: 3, cliente: 'Caio', total: 0 }
]
```

O [`$map`](/conceitos/arrays-na-agregacao) resolveu sem multiplicar fichas.

```ramos
O que você quer?
Agrupar por algo que está dentro da lista -> $unwind e $group
Uma soma ou filtro dentro de cada ficha -> $map, $filter, $reduce
```

> [!nao] Contar pedidos depois do `$unwind`
>
> Agora há uma ficha por **item**. `$sum: 1` conta itens, e não pedidos. Para pedidos, junte os `_id` com `$addToSet` e meça com `$size`.

> [!atencao] Duas listas abertas em sequência
>
> Uma ficha com 10 tags e 20 itens vira **200**. Abra uma, agrupe, e só então pense na outra.
