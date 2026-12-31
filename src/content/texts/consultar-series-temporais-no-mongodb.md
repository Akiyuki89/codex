> [!definicao]
>
> Consultar uma série é responder a perguntas **sobre o tempo**: a média por hora, a tendência, o que faltou. As ferramentas são as da [agregação](/conceitos/funcoes-de-janela-no-mongodb).

> [!analogia] Diário de peso
>
> Anotar o peso todo dia dá uma linha **tremida**. A média da semana mostra se você está mesmo emagrecendo. E, nos dias em que esqueceu de anotar, você liga os pontos.

```animacao
diario-de-peso-mongodb
```

```js preparar
const m = (h, min, graus) => ({ em: new Date(Date.UTC(2026, 7, 1, h, min)), sensor: "sala", graus });
db.createCollection("medidas", { timeseries: { timeField: "em", metaField: "sensor", granularity: "minutes" } })
db.medidas.insertMany([
  m(8, 0, 20), m(8, 30, 21), m(9, 0, 23), m(9, 30, 22),
  m(11, 0, 27), m(11, 30, 28), m(12, 0, 26),
])
```

O sensor falhou às 10 horas.

## Por hora

```js mongosh
db.medidas.aggregate([
  { $match: { sensor: "sala", em: { $gte: ISODate("2026-08-01"), $lt: ISODate("2026-08-02") } } },
  { $group: { _id: { $dateTrunc: { date: "$em", unit: "hour" } }, media: { $avg: "$graus" }, max: { $max: "$graus" } } },
  { $sort: { _id: 1 } }
])
```

O resultado:

```text resposta
[
  { _id: ISODate('2026-08-01T08:00:00.000Z'), media: 20.5, max: 21 },
  { _id: ISODate('2026-08-01T09:00:00.000Z'), media: 22.5, max: 23 },
  { _id: ISODate('2026-08-01T11:00:00.000Z'), media: 27.5, max: 28 },
  { _id: ISODate('2026-08-01T12:00:00.000Z'), media: 26, max: 26 }
]
```

Um gráfico de um mês com uma medida por minuto teria 43 mil pontos. A tela não tem esse tanto de espaço. Mande um por hora: 720.

## Alisar

A média da medida com as duas anteriores:

```js mongosh
db.medidas.aggregate([
  { $setWindowFields: {
      partitionBy: "$sensor", sortBy: { em: 1 },
      output: { lisa: { $avg: "$graus", window: { documents: [-2, 0] } } }
  } },
  { $project: { _id: 0, hora: { $dateToString: { date: "$em", format: "%H:%M" } }, graus: 1, lisa: { $round: ["$lisa", 1] } } }
])
```

O resultado:

```text resposta
[
  { graus: 20, hora: '08:00', lisa: 20 },
  { graus: 21, hora: '08:30', lisa: 20.5 },
  { graus: 23, hora: '09:00', lisa: 21.3 },
  { graus: 22, hora: '09:30', lisa: 22 },
  { graus: 27, hora: '11:00', lisa: 24 },
  { graus: 28, hora: '11:30', lisa: 25.7 },
  { graus: 26, hora: '12:00', lisa: 27 }
]
```

## Preencher a falha

```js mongosh
db.medidas.aggregate([
  { $group: { _id: { $dateTrunc: { date: "$em", unit: "hour" } }, media: { $avg: "$graus" } } },
  { $densify: { field: "_id", range: { step: 1, unit: "hour", bounds: "full" } } },
  { $fill: { sortBy: { _id: 1 }, output: { media: { method: "linear" } } } }
])
```

O resultado:

```text resposta
[
  { _id: ISODate('2026-08-01T08:00:00.000Z'), media: 20.5 },
  { _id: ISODate('2026-08-01T09:00:00.000Z'), media: 22.5 },
  { _id: ISODate('2026-08-01T10:00:00.000Z'), media: 25 },
  { _id: ISODate('2026-08-01T11:00:00.000Z'), media: 27.5 },
  { _id: ISODate('2026-08-01T12:00:00.000Z'), media: 26 }
]
```

O `$densify` criou a linha das 10 horas, e o `$fill` a ligou em **linha reta** com as vizinhas.

## Rápido de verdade

- Filtre por **`metaField` e período**. O banco descarta pacotes inteiros sem abrir.
- Crie um índice com os dois: `db.medidas.createIndex({ sensor: 1, em: -1 })`.
- O painel mostra sempre os mesmos resumos? Calcule uma vez por hora e guarde com [`$merge`](/conceitos/merge-e-out).

```ramos
Por quanto tempo guardar?
Cada medida -> 90 dias, com expireAfterSeconds
O resumo por hora -> 2 anos
O resumo por dia -> Para sempre: são 365 linhas por ano
```

> [!nao] Inventar medidas sem avisar
>
> A linha reta das 10 horas é um **palpite**. Em um gráfico, mostre pontilhado. Em um alarme, uma falha do sensor é notícia, e não um buraco para tapar.

> [!atencao] Fuso horário
>
> `$dateTrunc` por **dia** corta à meia-noite de Londres. Passe `timezone: "America/Sao_Paulo"`, ou o dia do seu cliente começa às nove da noite.
