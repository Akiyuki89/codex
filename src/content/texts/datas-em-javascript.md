> [!definicao]
>
> **`Date`** é o objeto de datas que existe desde o começo da linguagem. Ele guarda **um instante**, contado em milissegundos desde 1º de janeiro de 1970, em Londres. O **`Temporal`** é o substituto moderno.

> [!analogia] O relógio de Londres
>
> Pense no Date como um **cronômetro** ligado em 1970, em Londres, e que nunca parou. Ele só sabe um número enorme. Para dizer "são três da tarde de sexta", alguém olha o número e o **traduz** para o relógio da sua parede. Em Recife e em Tóquio, o número é o mesmo, e a parede mostra horas diferentes.

```animacao
cronometro-de-londres-js
```

## Criar

```js criar.js
const abertura = new Date('2027-01-10T15:30:00Z')

console.log(abertura.getTime())
console.log(abertura.toISOString())
console.log(new Date(2027, 0, 10).getMonth())
```

O resultado:

```text saída
1799595000000
2027-01-10T15:30:00.000Z
0
```

O `Z` do fim quer dizer "horário de Londres" (UTC). E olhe o terceiro: o **mês começa em zero**. Janeiro é `0`, dezembro é `11`. O dia do mês, não: começa em 1.

## A pegadinha da data sem hora

```js pegadinha.js
const nascimento = new Date('2027-01-10')
console.log(nascimento.toLocaleDateString('pt-BR', { timeZone: 'America/Sao_Paulo' }))
```

O resultado:

```text saída
09/01/2027
```

Saiu **dia 9**! Uma data sem hora é entendida como meia-noite **em Londres**. No Brasil, ainda é a noite do dia anterior. É o defeito de aniversário errado mais comum da internet.

## Mostrar para pessoas

```js mostrar.js
const d = new Date('2027-01-10T18:30:00Z')
const fuso = { timeZone: 'America/Sao_Paulo' }

console.log(new Intl.DateTimeFormat('pt-BR', fuso).format(d))
console.log(new Intl.DateTimeFormat('pt-BR', { dateStyle: 'full', timeStyle: 'short', ...fuso }).format(d))
console.log(new Intl.DateTimeFormat('en-US', { dateStyle: 'medium', ...fuso }).format(d))
```

O resultado:

```text saída
10/01/2027
domingo, 10 de janeiro de 2027 às 15:30
Jan 10, 2027
```

## Contas com Date

```js contas.js
const inicio = new Date('2027-01-10T00:00:00Z')
const fim = new Date('2027-03-01T00:00:00Z')
console.log((fim - inicio) / 86_400_000, 'dias')

const jan31 = new Date(2027, 0, 31)
jan31.setMonth(1)
console.log(jan31.getDate(), 'do mês', jan31.getMonth() + 1)
```

O resultado:

```text saída
50 dias
3 do mês 3
```

Subtrair dá milissegundos, e 86.400.000 deles fazem um dia. No segundo exemplo, "31 de fevereiro" não existe, e a data **escorregou** para março, sem avisar.

| Preciso | Uso |
| --- | --- |
| O instante de agora | `Date.now()` |
| Guardar no banco ou enviar | `toISOString()` |
| Mostrar na tela | `Intl.DateTimeFormat` |
| Somar meses, comparar dias | `Temporal`, ou uma biblioteca |

> [!atencao] Date muda no lugar
>
> `setMonth`, `setDate` e os outros alteram **o próprio objeto**. Se outra parte do programa guardava aquela data, ela mudou também. No Temporal, toda operação devolve um objeto novo.
