> [!definicao]
>
> **`$exists`** pergunta se o campo está na ficha. **`$type`** pergunta de que tipo é o valor.

> [!analogia] Inspetor de malas
>
> Primeira pergunta: "há um frasco aqui dentro?". Segunda: "e o que tem **no frasco**, água ou perfume?". `$exists` faz a primeira. `$type` faz a segunda.

```animacao
inspetor-de-malas-mongodb
```

## Uma coleção bagunçada

```js mongosh
db.clientes.insertMany([
  { _id: "Ana", idade: 30 },
  { _id: "Beto", idade: "41" },
  { _id: "Caio", idade: null },
  { _id: "Duda" }
]).acknowledged
const quem = f => db.clientes.find(f).toArray().map(c => c._id).join(", ")
quem({ idade: { $exists: true } })
quem({ idade: { $exists: false } })
quem({ idade: { $type: "number" } })
quem({ idade: { $type: "string" } })
```

O resultado:

```text resposta
Ana, Beto, Caio
Duda
Ana
Beto
```

O Caio **tem** o campo, com valor nulo. Por isso apareceu no primeiro.

`"number"` é um apelido que vale por todos os tipos de número.

## O retrato da coleção

Quantas fichas há de cada tipo?

```js mongosh
db.clientes.aggregate([
  { $group: { _id: { $type: "$idade" }, fichas: { $sum: 1 } } },
  { $sort: { _id: 1 } }
])
```

O resultado:

```text resposta
[
  { _id: 'int', fichas: 1 },
  { _id: 'missing', fichas: 1 },
  { _id: 'null', fichas: 1 },
  { _id: 'string', fichas: 1 }
]
```

`missing` quer dizer "não tem o campo". Se aparecem `string` e `int` na mesma lista, há um problema para consertar.

## A faxina

```js mongosh
db.clientes.updateMany(
  { idade: { $type: "string" } },
  [{ $set: { idade: { $toInt: "$idade" } } }]
).modifiedCount
quem({ idade: { $gte: 18 } })
```

O resultado:

```text resposta
1
Ana, Beto
```

Antes da faxina, o Beto não aparecia em "18 anos ou mais". Agora aparece.

## Nomes dos tipos

| Nome | Valor |
| --- | --- |
| `"string"` | Texto |
| `"int"`, `"long"`, `"double"`, `"decimal"` | Números |
| `"bool"` | Verdadeiro ou falso |
| `"date"` | Data |
| `"objectId"` | Identificador |
| `"array"` | Lista |
| `"object"` | Ficha de dentro |
| `"null"` | Nulo |

## Em listas

`{ notas: { $type: "string" } }` combina se **algum item** da lista for texto. Para saber se o campo é uma lista, use `{ $type: "array" }`.

> [!nao] `$exists: true` para "está preenchido"
>
> Ele aceita `null` e `""`. Para "tem um valor de verdade", use `{ $nin: [null, ""] }`.

> [!atencao] Não deixe acontecer de novo
>
> Depois da faxina, ligue a [validação](/conceitos/validacao-com-json-schema-no-mongodb) da coleção. Ela recusa idade com aspas na porta de entrada.
