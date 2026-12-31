> [!definicao]
>
> `$setWindowFields` calcula um valor para **cada ficha** olhando para um grupo de vizinhas, a **janela**, sem juntar ninguém.

> [!analogia] Corrida com placar individual
>
> No fim da prova, cada corredor continua sendo uma pessoa, mas agora sabe: "cheguei em **3º** na minha categoria" e "fiquei 4 segundos atrás do **da frente**". Ninguém foi somado. Todos ganharam uma informação.

```animacao
corrida-com-placar-mongodb
```

## Posição, acumulado e diferença

```js mongosh
db.vendas.insertMany([
  { loja: "A", dia: 1, total: 10 }, { loja: "A", dia: 2, total: 30 }, { loja: "A", dia: 3, total: 20 },
  { loja: "B", dia: 1, total: 50 }, { loja: "B", dia: 2, total: 40 }
]).acknowledged
db.vendas.aggregate([
  { $setWindowFields: {
    partitionBy: "$loja",
    sortBy: { dia: 1 },
    output: {
      acumulado: { $sum: "$total", window: { documents: ["unbounded", "current"] } },
      ontem: { $shift: { output: "$total", by: -1, default: 0 } }
    }
  } },
  { $project: { _id: 0 } }
])
```

O resultado:

```text resposta
[
  { loja: 'A', dia: 1, total: 10, acumulado: 10, ontem: 0 },
  { loja: 'A', dia: 2, total: 30, acumulado: 40, ontem: 10 },
  { loja: 'A', dia: 3, total: 20, acumulado: 60, ontem: 30 },
  { loja: 'B', dia: 1, total: 50, acumulado: 50, ontem: 0 },
  { loja: 'B', dia: 2, total: 40, acumulado: 90, ontem: 50 }
]
```

- `partitionBy` recomeça a conta em cada loja.
- `["unbounded", "current"]` quer dizer "do começo até esta".
- `$shift` com `-1` olha a ficha **anterior**.

## Ranking

```js mongosh
db.vendas.aggregate([
  { $setWindowFields: { partitionBy: "$loja", sortBy: { total: -1 }, output: { lugar: { $rank: {} } } } },
  { $match: { lugar: { $lte: 2 } } },
  { $project: { _id: 0, loja: 1, total: 1, lugar: 1 } }
])
```

O resultado:

```text resposta
[
  { loja: 'A', total: 30, lugar: 1 },
  { loja: 'A', total: 20, lugar: 2 },
  { loja: 'B', total: 50, lugar: 1 },
  { loja: 'B', total: 40, lugar: 2 }
]
```

Os dois melhores dias de cada loja. Em empates:

| Função | Dois em primeiro, e depois |
| --- | --- |
| `$rank` | 1, 1, **3** |
| `$denseRank` | 1, 1, **2** |
| `$documentNumber` | 1, 2, 3 |

## Média móvel

A média dos **três** últimos dias alisa os sobes e desces de um gráfico:

```js mongosh
db.vendas.aggregate([
  { $match: { loja: "A" } },
  { $setWindowFields: { sortBy: { dia: 1 }, output: {
    media: { $avg: "$total", window: { documents: [-2, 0] } }
  } } },
  { $project: { _id: 0, dia: 1, media: 1 } }
])
```

O resultado:

```text resposta
[ { dia: 1, media: 10 }, { dia: 2, media: 20 }, { dia: 3, media: 20 } ]
```

`[-2, 0]` são as duas anteriores e a atual. Com datas, use `range` e `unit`: `{ range: [-6, "current"], unit: "day" }` pega sete **dias**, mesmo que falte ficha em algum.

## `$group` ou janela?

```ramos
O que você quer ver?
Uma linha por loja -> $group
Todas as linhas, com a posição ou o acumulado -> $setWindowFields
```

> [!nao] Dia que falta conta errado
>
> Com `documents: [-2, 0]`, "três últimas fichas" pode ser três semanas, se a loja fechou. Use `range` com data, ou preencha os buracos com [`$densify`](/conceitos/densify-e-fill).

> [!atencao] Um índice ajuda
>
> Um índice em `{ loja: 1, dia: 1 }`, os mesmos campos de `partitionBy` e `sortBy`, evita que o banco ordene tudo na memória.
