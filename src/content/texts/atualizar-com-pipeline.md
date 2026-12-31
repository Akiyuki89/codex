> [!definicao]
>
> Quando a mudança vem **entre colchetes**, ela vira um pequeno [pipeline](/conceitos/pipeline-de-agregacao). Aí o valor novo pode usar os **outros campos** da ficha.

> [!analogia] Planilha com fórmula
>
> Escrever `50` na célula é uma coisa. Escrever `=A1*B1` é outra: a planilha **calcula** com o que está ao lado. Os colchetes são o sinal de igual.

```animacao
planilha-com-formula-mongodb
```

## Juntar dois campos

```js mongosh
db.itens.insertMany([
  { _id: 1, produto: "Caneca", preco: 30, quantidade: 2 },
  { _id: 2, produto: "Boné", preco: 50, quantidade: 3 }
]).acknowledged
db.itens.updateMany({}, [
  { $set: { total: { $multiply: ["$preco", "$quantidade"] } } }
]).modifiedCount
db.itens.find()
```

O resultado:

```text resposta
2
[
  { _id: 1, produto: 'Caneca', preco: 30, quantidade: 2, total: 60 },
  { _id: 2, produto: 'Boné', preco: 50, quantidade: 3, total: 150 }
]
```

`"$preco"`, com cifrão e aspas, quer dizer "o valor do campo preco **desta** ficha".

Sem os colchetes, `$set: { total: "$preco" }` gravaria o texto `$preco`. É o tropeço mais comum aqui.

## Decidir com uma condição

```js mongosh
db.itens.updateMany({}, [
  { $set: { frete: { $cond: [{ $gte: ["$total", 100] }, 0, 15] } } }
]).modifiedCount
db.itens.find({}, { total: 1, frete: 1 })
```

O resultado:

```text resposta
2
[ { _id: 1, total: 60, frete: 15 }, { _id: 2, total: 150, frete: 0 } ]
```

Lê-se: se o total é 100 ou mais, frete 0; senão, 15.

## Uma etapa usa a anterior

```js mongosh
db.itens.updateMany({}, [
  { $set: { final: { $add: ["$total", "$frete"] } } },
  { $set: { etiqueta: { $concat: ["$produto", " - R$ ", { $toString: "$final" }] } } },
  { $unset: ["final"] }
]).modifiedCount
db.itens.find({}, { etiqueta: 1 })
```

O resultado:

```text resposta
2
[
  { _id: 1, etiqueta: 'Caneca - R$ 75' },
  { _id: 2, etiqueta: 'Boné - R$ 150' }
]
```

`final` nasceu na primeira etapa, foi usado na segunda e removido na terceira.

## O que cabe dentro

Só estas etapas: `$set` (ou `$addFields`), `$unset` (ou `$project`) e `$replaceWith` (ou `$replaceRoot`). Nada de `$lookup`: a ficha só enxerga **ela mesma**.

| Quero | Use |
| --- | --- |
| Um valor fixo | `$set` comum, sem colchetes |
| Somar um número fixo | `$inc` |
| Um valor que depende de outros campos | Pipeline |
| Um valor que está em outra coleção | [`$merge`](/conceitos/merge-e-out) |

> [!nao] Misturar os dois mundos
>
> Operadores como `$push` e `$inc` **não** funcionam dentro dos colchetes. No pipeline, a soma é `$add` e a lista cresce com `$concatArrays`.

> [!atencao] Teste sem gravar
>
> Rode o mesmo cálculo com `aggregate` e `$project` antes. Você vê o resultado de cada ficha e só depois troca por `updateMany`.
