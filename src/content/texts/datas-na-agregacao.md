> [!definicao]
>
> As **expressões de data** respondem "que mês?", "quantos dias?" e "daqui a uma semana?" dentro da agregação.

> [!analogia] Folhinha da parede
>
> Todos os compromissos de agosto estão **na mesma folha**, não importa a hora. Arrancar para a folha certa é truncar. Contar os quadradinhos entre dois dias é a diferença. E a folhinha do Japão vira a página **antes** da sua.

```animacao
folhinha-da-parede-mongodb
```

## Vendas por mês

```js mongosh
db.vendas.insertMany([
  { em: new Date("2026-07-15T12:00:00Z"), total: 50 },
  { em: new Date("2026-08-01T01:30:00Z"), total: 100 },
  { em: new Date("2026-08-20T15:00:00Z"), total: 30 }
]).acknowledged
const porMes = timezone => db.vendas.aggregate([
  { $group: { _id: { $dateTrunc: { date: "$em", unit: "month", timezone } }, total: { $sum: "$total" } } },
  { $sort: { _id: 1 } },
  { $project: { _id: 0, mes: { $dateToString: { date: "$_id", format: "%m/%Y", timezone } }, total: 1 } }
])
porMes("UTC")
porMes("America/Sao_Paulo")
```

O resultado:

```text resposta
[ { total: 50, mes: '07/2026' }, { total: 130, mes: '08/2026' } ]
[ { total: 150, mes: '07/2026' }, { total: 30, mes: '08/2026' } ]
```

A venda de 1º de agosto, 01:30 em UTC, foi às **22:30 de 31 de julho** em São Paulo. O fuso mudou 100 de mês. Sempre informe o `timezone`.

## Prazos e distâncias

```js mongosh
db.tarefas.insertOne({ inicio: new Date("2026-08-10T12:00:00Z"), fim: new Date("2026-08-25T18:00:00Z") }).acknowledged
db.tarefas.aggregate([{ $project: {
  _id: 0,
  dias: { $dateDiff: { startDate: "$inicio", endDate: "$fim", unit: "day" } },
  lembrete: { $dateSubtract: { startDate: "$fim", unit: "week", amount: 1 } },
  diaDaSemana: { $isoDayOfWeek: "$inicio" }
} }])
```

O resultado:

```text resposta
[
  {
    dias: Long('15'),
    lembrete: ISODate('2026-08-18T18:00:00.000Z'),
    diaDaSemana: 1
  }
]
```

O `$isoDayOfWeek` vai de 1, segunda, a 7, domingo.

## As ferramentas

| Quero | Uso |
| --- | --- |
| Agrupar por período | `$dateTrunc` |
| Mostrar formatado | `$dateToString` |
| Texto para data | `$dateFromString` |
| Somar e subtrair prazo | `$dateAdd`, `$dateSubtract` |
| Distância | `$dateDiff` |
| Só um pedaço | `$year`, `$month`, `$hour`, `$isoWeek` |
| Agora | `"$$NOW"` |

`unit` aceita `second`, `minute`, `hour`, `day`, `week`, `month`, `quarter` e `year`.

## `$dateDiff` conta viradas

De 31 de dezembro às 23:59 a 1º de janeiro às 00:01, a diferença em `year` é **1**: ele conta quantas vezes o ano **virou**, e não 365 dias. Para horas exatas, subtraia as datas: `{ $subtract: ["$fim", "$inicio"] }` dá os milissegundos.

> [!nao] Agrupar por `$month`
>
> `{ _id: { $month: "$em" } }` junta agosto de 2025 com agosto de 2026. Use `$dateTrunc`, que guarda o ano.

> [!atencao] Filtre com data pronta
>
> No `$match`, compare com datas calculadas no programa: `{ em: { $gte: inicioDoMes } }`. Calcular dentro do filtro, com `$expr` e `$month`, impede o uso do índice.
