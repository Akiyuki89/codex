> [!definicao]
>
> **Converter** é mudar o tipo de um valor: o texto `"42"` no número `42`. `$convert` faz isso com proteção; `$toInt`, `$toDate` e outros são os atalhos.

> [!analogia] Trocar moeda
>
> Você entrega dólares e recebe reais. Mas alguém entrega uma nota de **brinquedo**. O caixa pode chamar a polícia e fechar a loja, ou pôr a nota de lado e **seguir com a fila**.

```animacao
trocar-moeda-mongodb
```

## Com proteção

```js mongosh
db.importados.insertMany([
  { _id: 1, preco: "30.50", em: "2026-08-10" },
  { _id: 2, preco: "a combinar", em: "10/08/2026" },
  { _id: 3, em: "2026-08-12" }
]).acknowledged
db.importados.aggregate([{ $project: {
  preco: { $convert: { input: "$preco", to: "double", onError: "inválido", onNull: 0 } },
  em: { $convert: { input: "$em", to: "date", onError: null } }
} }])
```

O resultado:

```text resposta
[
  { _id: 1, preco: 30.5, em: ISODate('2026-08-10T00:00:00.000Z') },
  { _id: 2, preco: 'inválido', em: ISODate('2026-10-08T00:00:00.000Z') },
  { _id: 3, preco: 0, em: ISODate('2026-08-12T00:00:00.000Z') }
]
```

`onError` recolhe o que não converte. `onNull` cuida do que falta.

## Sem proteção

```js mongosh
db.importados.aggregate([{ $project: { preco: { $toDouble: "$preco" } } }])
```

O resultado:

```text resposta
Failed to parse number 'a combinar' in $convert with no onError value: Invalid number
```

Uma ficha ruim, e **nenhuma** resposta.

## Os atalhos

| Atalho | Vira |
| --- | --- |
| `$toInt`, `$toLong` | Número inteiro |
| `$toDouble` | Número com vírgula |
| `$toDecimal` | Dinheiro, com precisão exata |
| `$toString` | Texto |
| `$toDate` | Data |
| `$toBool` | `true` ou `false`; **todo texto vira `true`**, até `"false"` |
| `$toObjectId` | Um [ObjectId](/conceitos/objectid) |

## Datas no formato brasileiro

```js mongosh
db.importados.aggregate([{ $match: { _id: 2 } }, { $project: { _id: 0, em: {
  $dateFromString: { dateString: "$em", format: "%d/%m/%Y", timezone: "America/Sao_Paulo" }
} } }])
```

O resultado:

```text resposta
[ { em: ISODate('2026-08-10T03:00:00.000Z') } ]
```

## Arrumar de vez

Converter a cada leitura gasta tempo e não usa índice. Conserte a coleção:

```js mongosh
db.importados.updateMany({ preco: { $type: "string" } }, [
  { $set: { preco: { $convert: { input: "$preco", to: "double", onError: "$preco" } } } }
]).modifiedCount
db.importados.find({ preco: { $type: "string" } })
```

O resultado:

```text resposta
1
[ { _id: 2, preco: 'a combinar', em: '10/08/2026' } ]
```

O que não deu para converter ficou como estava, e a busca mostra o que alguém precisa olhar.

> [!nao] Vírgula decimal
>
> `"30,50"` não vira número. Troque antes: `$replaceAll` de `,` por `.`. E, em `"1.250,00"`, tire o ponto primeiro.

> [!atencao] `$lookup` vazio?
>
> Se de um lado há um ObjectId e do outro um texto, converta antes de juntar: `{ $set: { clienteId: { $toObjectId: "$clienteId" } } }`.
