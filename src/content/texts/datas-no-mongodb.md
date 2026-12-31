> [!definicao]
>
> O tipo **Date** guarda um **instante**: quantos milissegundos se passaram desde 1º de janeiro de 1970, no horário universal, o **UTC**.

> [!analogia] Jogo da Copa
>
> O jogo começa em um instante só. No Brasil o relógio marca 16h; no Japão, 4h do dia seguinte. O apito é o **mesmo**. Guardar em UTC é anotar o apito, e não o relógio de alguém.

```animacao
jogo-da-copa-mongodb
```

## Guardar

```js mongosh
db.consultas.insertOne({ quem: "Bia", quando: new Date("2026-08-10T14:00:00-03:00") }).acknowledged
db.consultas.findOne({}, { _id: 0 })
```

O resultado:

```text resposta
{ quem: 'Bia', quando: ISODate('2026-08-10T17:00:00.000Z') }
```

Você escreveu 14h em Brasília (`-03:00`). Apareceu 17h, com um `Z` no fim. Não está errado: `Z` é o UTC, e os dois são o mesmo instante.

## Mostrar no fuso da pessoa

```js mongosh
db.consultas.findOne().quando.toLocaleString("pt-BR", { timeZone: "America/Sao_Paulo" })
```

O resultado:

```text resposta
10/08/2026, 14:00:00
```

## Buscar um dia inteiro

O dia 10 em Brasília vai da meia-noite do dia 10 até **antes** da meia-noite do dia 11:

```js mongosh
db.consultas.countDocuments({
  quando: {
    $gte: new Date("2026-08-10T00:00:00-03:00"),
    $lt: new Date("2026-08-11T00:00:00-03:00")
  }
})
```

O resultado:

```text resposta
1
```

`$gte` inclui o começo; `$lt` deixa o fim de fora. Assim, nenhum instante cai em dois dias, e você não precisa escrever `23:59:59.999`.

## Só o dia, sem hora

Aniversário e feriado não são instantes. Meia-noite de 5 de maio em Brasília ainda é 5 de maio em UTC, mas para quem está a leste de Londres é o contrário: o dia pode **voltar um**. Nesses casos, guarde texto:

| Dado | Guarde como |
| --- | --- |
| Momento da compra | Date |
| Prazo que vence em uma hora certa | Date |
| Aniversário | Texto `"1990-05-12"` |
| Compromisso futuro, com hora local | Date **e** o nome do fuso |

O último caso existe porque governos mudam regras de fuso. Com o nome guardado, dá para recalcular.

> [!nao] Data como texto "10/08/2026"
>
> Ordena errado (10/08 vem antes de 11/01), não faz conta e ninguém sabe se é dia/mês ou mês/dia. Se precisar ser texto, use ano-mês-dia.

> [!atencao] `Date()` sem `new`
>
> No JavaScript, `Date()` devolve um **texto**, e o banco guarda esse texto sem reclamar. Escreva `new Date()`. No `mongosh`, `ISODate()` também funciona.
