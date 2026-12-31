> [!definicao]
>
> O **profiler** é um observador que grava, na coleção `system.profile`, as operações que passaram de um tempo escolhido, com **tudo** o que elas fizeram.

> [!analogia] Radar de velocidade
>
> Ele fica ligado, calado. Só fotografa quem passou do limite. No fim do dia, você não assiste a doze horas de estrada: olha **só as fotos**.

```animacao
radar-de-velocidade-mongodb
```

## Ligar, usar, olhar

```js mongosh
db.pedidos.insertMany(Array.from({ length: 100000 }, (_, i) => ({ _id: i, cliente: i % 1000, total: i % 500 }))).acknowledged;
db.setProfilingLevel(1, { slowms: 5 }).ok;
db.pedidos.findOne({ _id: 7 }).total;
db.pedidos.find({ cliente: 7 }).toArray().length;
db.pedidos.aggregate([{ $group: { _id: "$cliente", soma: { $sum: "$total" } } }]).toArray().length;
db.setProfilingLevel(0).ok
```

```js mongosh
db.system.profile.find({ op: { $ne: "getmore" }, ns: /pedidos/ }).toArray().map((x) => ({
  oque: x.op === "query" ? "find " + JSON.stringify(x.command.filter) : "aggregate", plano: x.planSummary, olhou: x.docsExamined, devolveu: x.nreturned,
}))
```

O resultado:

```text resposta
[
  {
    oque: 'find {"cliente":7}',
    plano: 'COLLSCAN',
    olhou: 100000,
    devolveu: 100
  },
  {
    oque: 'aggregate',
    plano: 'COLLSCAN',
    olhou: 100000,
    devolveu: 101
  }
]
```

A busca por `_id` não aparece: foi rápida. As outras duas varreram a coleção (`COLLSCAN`).

## Os níveis

| Nível | Anota |
| --- | --- |
| 0 | Nada (o padrão). O log continua anotando as lentas |
| 1 | O que passar de `slowms` |
| 2 | Tudo. **Nunca** em produção |

Dá para filtrar melhor, com condições:

```js exemplo
db.setProfilingLevel(1, { filter: { millis: { $gt: 100 }, docsExamined: { $gt: 10000 } } })
```

## Como ler

```ramos
O que o número diz
docsExamined muito maior que nreturned -> Falta índice, ou ele não ajuda
hasSortStage: true -> Ordenou na memória. O índice poderia trazer em ordem
millis alto e cpuNanos baixo -> Ficou esperando: disco, fila ou trava
Muitas iguais e rápidas -> O problema é a quantidade. Veja N+1
```

Copie a consulta e passe no [explain](/conceitos/explain-no-mongodb).

> [!nao] "Liguei e esqueci"
>
> `system.profile` tem tamanho fixo (1 MB) e joga fora as antigas, então não enche o disco. Mas **cada** operação anotada é mais uma gravação. E as consultas ficam ali com os valores, inclusive e-mails e CPFs.

> [!atencao] Para olhar todo dia
>
> O [log](/conceitos/consultas-lentas-no-log) já traz as consultas acima de 100 ms, sem ligar nada. Use o profiler quando precisar baixar esse limite por meia hora.
