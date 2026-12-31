> [!definicao]
>
> **`$currentDate`** pede ao banco que escreva, em um campo, a data e a hora **dele** no momento da mudança.

> [!analogia] Relógio de ponto
>
> Se cada funcionário anota a hora do próprio relógio, um diz 8h, outro 8h07, e ninguém se entende. O **relógio da parede** vale para todos.

```animacao
relogio-de-ponto-mongodb
```

## Marcar a mudança

```js mongosh
db.artigos.insertOne({ _id: 1, titulo: "Olá", criadoEm: new Date("2026-01-10T12:00:00Z") }).acknowledged
db.artigos.updateOne({ _id: 1 }, {
  $set: { titulo: "Olá, mundo" },
  $currentDate: { atualizadoEm: true }
}).modifiedCount
const a = db.artigos.findOne({ _id: 1 })
a.criadoEm
a.atualizadoEm > a.criadoEm
```

O resultado:

```text resposta
ISODate('2026-01-10T12:00:00.000Z')
true
```

`true` quer dizer "use o tipo Date".

## Duas datas que todo sistema pede

| Campo | Quando muda | Como |
| --- | --- | --- |
| `criadoEm` | Só no nascimento | No `insertOne`, ou com `$setOnInsert` no [upsert](/conceitos/upsert-no-mongodb) |
| `atualizadoEm` | Em toda mudança | `$currentDate` |

Para o nascimento, o `insertOne` não aceita `$currentDate`. Use `new Date()` no programa, ou leia a data que já vem dentro do [ObjectId](/conceitos/objectid).

## Não esquecer nunca

Como o banco não faz sozinho, alguém vai esquecer. Passe todas as mudanças por uma função:

```js atualiza.mjs
export function atualizar(colecao, filtro, mudanca) {
  return colecao.updateOne(filtro, {
    ...mudanca,
    $currentDate: { ...mudanca.$currentDate, atualizadoEm: true },
  });
}
```

O [Mongoose](/conceitos/mongoose-esquema-e-modelo) tem isso pronto: a opção `timestamps: true`.

## Dentro de um cálculo

Quando a mudança é um [pipeline](/conceitos/atualizar-com-pipeline), a hora do banco se chama `$$NOW`. Dá para fazer conta com ela:

```js mongosh
db.artigos.updateOne({ _id: 1 }, [
  { $set: { expiraEm: { $dateAdd: { startDate: "$$NOW", unit: "day", amount: 30 } } } }
]).modifiedCount
db.artigos.countDocuments({ expiraEm: { $gt: new Date() } })
```

O resultado:

```text resposta
1
1
```

> [!nao] Usar `atualizadoEm` para decidir quem ganha
>
> Duas gravações no mesmo milissegundo empatam. Para não perder edições, use um [número de versão](/conceitos/controle-otimista-no-mongodb), e não a hora.

> [!atencao] Existe um tipo chamado Timestamp
>
> `{ $type: "timestamp" }` grava um formato que o próprio MongoDB usa por dentro, nas réplicas. Para o seu sistema, use sempre `true` ou `{ $type: "date" }`.
