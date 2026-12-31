> [!definicao]
>
> Etapas como `$sort` e `$group` precisam **juntar muitas fichas** antes de responder. Cada uma pode usar até **100 MB** de memória. Além disso, vai para o disco.

> [!analogia] Mesa de quebra-cabeça
>
> Com 500 peças, cabe tudo na mesa. Com 50 mil, você enche o **chão**, a cama e o corredor. Ainda dá para montar, mas cada peça agora exige uma caminhada.

```animacao
mesa-de-quebra-cabeca-mongodb
```

## Quem guarda e quem deixa passar

| Deixa passar uma a uma | Precisa guardar |
| --- | --- |
| `$match`, `$project`, `$set` | `$sort` sem índice |
| `$unwind`, `$limit` | `$group` |
| `$lookup` | `$bucketAuto`, `$setWindowFields`, `$facet` |

## Ver o limite

Para enxergar sem gerar gigabytes, baixamos o teto do laboratório por um instante, só para esta consulta:

```js mongosh
db.eventos.insertMany(Array.from({ length: 20000 }, (_, i) => ({ v: Math.random(), texto: "x".repeat(500) }))).acknowledged
const nome = "internalQueryMaxBlockingSortMemoryUsageBytes"
const antes = db.adminCommand({ getParameter: 1, [nome]: 1 })[nome]
db.adminCommand({ setParameter: 1, [nome]: 1000000 }).ok
const etapas = [{ $sort: { v: 1 } }]
JSON.stringify(db.eventos.explain("executionStats").aggregate(etapas)).includes('"usedDisk":true')
try { db.eventos.aggregate(etapas, { allowDiskUse: false }).toArray() } catch (e) { e.codeName }
db.adminCommand({ setParameter: 1, [nome]: antes }).ok
```

O resultado:

```text resposta
true
QueryExceededMemoryLimitNoDiskUseAllowed
```

A primeira linha diz que a ordenação usou o disco. Desde a versão 6.0, esse é o **padrão**. Com `allowDiskUse: false`, a consulta prefere falhar a ficar lenta. No Atlas gratuito, o disco não está disponível, e o erro aparece.

## Consertar

**Do mais barato ao mais caro**

```fluxo
Filtre antes, com $match
Ordene com a ajuda de um índice
Ponha $limit logo depois do $sort
Deixe de guardar fichas inteiras no $push
Divida: um resumo por dia, depois um por mês
```

O penúltimo é o mais esquecido. Compare:

| `$group` | Guarda |
| --- | --- |
| `{ fichas: { $push: "$$ROOT" } }` | Todas as fichas, inteiras |
| `{ total: { $sum: "$total" } }` | **Um** número por grupo |
| `{ ids: { $push: "$_id" } }` | Só os códigos |

## Outro limite

O resultado de cada ficha ainda precisa caber em [16 MB](/conceitos/limite-de-16-mb). O disco não ajuda nisso.

> [!nao] Ligar o disco e esquecer
>
> O erro sumiu, e o relatório passou de 2 para 90 segundos. O disco evita a falha, e não a lentidão. Procure `usedDisk: true` no `explain` e nos registros.

> [!atencao] Um servidor dividido
>
> Dez relatórios ao mesmo tempo são dez vezes 100 MB. Rode os pesados em horário calmo, ou em um [secundário](/conceitos/ler-dos-secundarios).
