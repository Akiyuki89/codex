> [!definicao]
>
> **`Temporal`** é a forma moderna de lidar com datas em JavaScript. Em vez de um objeto que tenta ser tudo, há **vários tipos**, cada um com uma ideia: "só o dia", "só a hora", "este instante exato", "esta hora neste lugar".

> [!analogia] Calendário, relógio e passagem aérea
>
> Um **aniversário** é um dia no calendário: não tem hora nem fuso. O **horário de abrir** é uma hora na parede, todo dia. A **passagem aérea** tem dia, hora e cidade: errar o fuso é perder o voo. Três coisas diferentes, e o `Date` guardava todas no mesmo saco.

```animacao
calendario-relogio-passagem-js
```

## Um tipo para cada ideia

| Tipo | Guarda | Exemplo |
| --- | --- | --- |
| `PlainDate` | Só a data | Aniversário, vencimento |
| `PlainTime` | Só a hora | "Abrimos às 10h" |
| `PlainDateTime` | Data e hora, sem lugar | Um compromisso anotado |
| `Instant` | Um ponto exato no tempo | Quando o pedido entrou |
| `ZonedDateTime` | Data, hora e lugar | Um voo, uma reunião |
| `Duration` | Uma quantidade de tempo | "2 meses e 3 dias" |

```js tipos.js
const aniversario = Temporal.PlainDate.from('2027-01-10')
console.log(aniversario.toString(), 'mês', aniversario.month)
console.log(aniversario.toLocaleString('pt-BR', { dateStyle: 'long' }))
```

O resultado:

```text saída
2027-01-10 mês 1
10 de janeiro de 2027
```

Janeiro é **1**, e o dia 10 continua dia 10 em qualquer lugar do mundo, porque não há fuso para atrapalhar.

## Somar sem susto

```js somar.js
const jan31 = Temporal.PlainDate.from('2027-01-31')

console.log(jan31.add({ months: 1 }).toString())
console.log(jan31.add({ days: 30 }).toString())
console.log('original:', jan31.toString())
```

O resultado:

```text saída
2027-02-28
2027-03-02
original: 2027-01-31
```

Um mês depois de 31 de janeiro é o **último dia** de fevereiro, e não 3 de março. E o original não mudou.

## Quanto tempo falta?

```js falta.js
const hoje = Temporal.PlainDate.from('2027-01-10')
const ferias = Temporal.PlainDate.from('2027-07-01')

console.log(hoje.until(ferias).days, 'dias')

const d = hoje.until(ferias, { largestUnit: 'month' })
console.log(d.months, 'meses e', d.days, 'dias')
console.log(Temporal.PlainDate.compare(hoje, ferias))
```

O resultado:

```text saída
172 dias
5 meses e 21 dias
-1
```

`compare` devolve -1, 0 ou 1, pronto para o `sort`.

## A mesma reunião em duas cidades

```js reuniao.js
const recife = Temporal.ZonedDateTime.from('2027-01-10T15:00[America/Recife]')
const lisboa = recife.withTimeZone('Europe/Lisbon')

console.log(recife.toPlainTime().toString(), 'em Recife')
console.log(lisboa.toPlainTime().toString(), 'em Lisboa')
console.log(recife.toInstant().equals(lisboa.toInstant()))
```

O resultado:

```text saída
15:00:00 em Recife
18:00:00 em Lisboa
true
```

Horas diferentes na parede, o **mesmo instante**.

## Conviver com o Date

```js ponte.js
const antigo = new Date('2027-01-10T18:00:00Z')
const instante = antigo.toTemporalInstant()
console.log(instante.toZonedDateTimeISO('America/Recife').toPlainDate().toString())

const deVolta = new Date(instante.epochMilliseconds)
console.log(deVolta.toISOString())
```

O resultado:

```text saída
2027-01-10
2027-01-10T18:00:00.000Z
```

> [!atencao] Confira antes de usar em sites
>
> Os exemplos desta página rodaram no Node.js 26, que já traz o Temporal. Entre os navegadores, a chegada não foi ao mesmo tempo. Veja a compatibilidade na MDN e, se precisar, use um polyfill como `@js-temporal/polyfill`.
