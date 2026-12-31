> [!definicao]
>
> O **`explain`** mostra **como** o banco respondeu a uma consulta: que índice usou, quantas fichas leu e quantas devolveu.

> [!analogia] Nota do mecânico
>
> O carro ficou pronto, mas caro. Na nota detalhada está escrito: "testei **40 peças** para trocar uma". Sem a nota, você só saberia que demorou.

```animacao
nota-do-mecanico-mongodb
```

## Os três números

```js mongosh
db.pedidos.insertMany(Array.from({ length: 30000 }, (_, i) => ({
  cliente: i % 1000, estado: ["pago", "aberto"][i % 2], total: (i * 13) % 503
}))).acknowledged
const ver = c => {
  const { nReturned, totalKeysExamined, totalDocsExamined } = c.explain("executionStats").executionStats
  return { nReturned, totalKeysExamined, totalDocsExamined }
}
ver(db.pedidos.find({ cliente: 42, total: { $gt: 200 } }))
```

O resultado:

```text resposta
{ nReturned: 18, totalKeysExamined: 0, totalDocsExamined: 30000 }
```

| Campo | Quer dizer |
| --- | --- |
| `nReturned` | Quantas fichas a consulta devolveu |
| `totalKeysExamined` | Quantas linhas do índice leu |
| `totalDocsExamined` | Quantas fichas abriu |

Abriu **30 mil** para devolver 18. Aí está a lentidão.

## Melhorar e medir de novo

```js mongosh
db.pedidos.createIndex({ cliente: 1 })
ver(db.pedidos.find({ cliente: 42, total: { $gt: 200 } }))
db.pedidos.createIndex({ cliente: 1, total: 1 })
ver(db.pedidos.find({ cliente: 42, total: { $gt: 200 } }).hint("cliente_1_total_1"))
```

O resultado:

```text resposta
cliente_1
{ nReturned: 18, totalKeysExamined: 30, totalDocsExamined: 30 }
cliente_1_total_1
{ nReturned: 18, totalKeysExamined: 18, totalDocsExamined: 18 }
```

Com `cliente`, abriu 30. Com `cliente` e `total`, abriu exatamente as 18. Esse é o alvo: **os três números iguais**.

## Ler o resto

```js mongosh
const p = db.pedidos.find({ cliente: 42, total: { $gt: 200 } }).hint("cliente_1_total_1").explain().queryPlanner.winningPlan
p.stage
p.inputStage.stage
p.inputStage.indexName
p.inputStage.indexBounds
```

O resultado:

```text resposta
FETCH
IXSCAN
cliente_1_total_1
{ cliente: [ '[42, 42]' ], total: [ '(200, inf]' ] }
```

O plano se lê de dentro para fora: primeiro `IXSCAN`, depois `FETCH`. O `indexBounds` é o trecho da lista que foi lido. O nome de cada etapa está em [IXSCAN, COLLSCAN e outras etapas](/conceitos/ixscan-e-collscan).

## Os três níveis

| Chamada | Roda a consulta? | Mostra |
| --- | --- | --- |
| `.explain()` | Não | Só o plano |
| `.explain("executionStats")` | Sim | O plano e os números |
| `.explain("allPlansExecution")` | Sim | Também os planos que perderam |

Funciona em `find`, `count`, `aggregate`, `update` e `delete`. Nos dois últimos, **nada é alterado**: `db.pedidos.explain("executionStats").deleteMany({ cliente: 42 })`.

## Uma rotina

**Da queixa ao conserto**

```fluxo
Descubra a consulta exata que está lenta
Rode o explain com executionStats
Lidas muito maiores que devolvidas? Falta índice
Crie o índice pela regra ESR
Rode o explain de novo
```

> [!nao] Olhar só o tempo
>
> `executionTimeMillis` muda a cada vez: depende do que já está na memória e de quem mais usa o banco. O número de fichas lidas **não mente**.

> [!atencao] Teste com dados de verdade
>
> Com 50 fichas, tudo leva 0 ms, com ou sem índice. Gere uma quantidade parecida com a real antes de decidir.
