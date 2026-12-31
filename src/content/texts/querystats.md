> [!definicao]
>
> O **`$queryStats`** soma, para cada **formato** de consulta, quantas vezes ela rodou e quanto custou. O formato é a consulta sem os valores: `{ cliente: 7 }` e `{ cliente: 8 }` são a mesma.

> [!analogia] Fatura do celular
>
> A ligação internacional de R$ 20 chama a atenção. Mas os **quatrocentos** cafezinhos de R$ 6 no cartão somam muito mais. Só dá para ver quando alguém **soma por categoria**.

```animacao
soma-dos-cafezinhos-mongodb
```

## Por que somar

| Consulta | Tempo de cada | Vezes por hora | Total por hora |
| --- | --- | --- | --- |
| Relatório do mês | 4.000 ms | 2 | 8 s |
| Buscar o carrinho | 15 ms | 90.000 | **1.350 s** |

O profiler só mostraria a primeira. Quem ocupa o banco é a segunda.

## No Atlas

```js exemplo
db.getSiblingDB("admin").aggregate([
  { $queryStats: {} },
  { $project: { forma: "$key.queryShape", vezes: "$metrics.execCount", totalMicros: "$metrics.totalExecMicros.sum" } },
  { $sort: { totalMicros: -1 } },
  { $limit: 10 },
])
```

A documentação avisa que o formato da resposta **pode mudar** entre versões. Use para olhar, e não como base de um programa. Na tela do Atlas, o *Query Insights* mostra a mesma ideia em gráficos.

## Fora do Atlas: somar o log

Cada linha de consulta lenta do log traz um `queryShapeHash`: o carimbo do formato. Dá para agrupar por ele. O limite de "lenta" baixado para zero, por instantes:

```js mongosh
db.carrinhos.insertMany(Array.from({ length: 30000 }, (_, i) => ({ _id: i, pessoa: i % 6000 }))).acknowledged;
db.setProfilingLevel(0, { slowms: 0 }).ok;
for (let i = 0; i < 200; i++) db.carrinhos.find({ pessoa: i }).toArray();
db.carrinhos.aggregate([{ $group: { _id: "$pessoa", n: { $sum: 1 } } }, { $sort: { n: -1 } }]).toArray().length;
db.setProfilingLevel(0, { slowms: 100 }).ok
```

```bash somar.sh
docker logs --since 1m banco 2>&1 | jq -rR '
  fromjson? | select(.msg == "Slow query" and .attr.queryShapeHash and (.attr.ns // "" | endswith(".carrinhos")))
  | [.attr.queryShapeHash[0:8], (.attr.command | if .find then "find " + (.filter | keys | join(",")) else "aggregate" end), .attr.durationMillis] | @tsv
' | awk -F'\t' '{ n[$1" "$2]++; t[$1" "$2] += $3 } END { for (k in n) print t[k] " ms no total,", n[k], "vezes:", k }' | sort -rn
```

```bash
bash somar.sh
```

```text saída
659 ms no total, 200 vezes: 42472557 find pessoa
8 ms no total, 2 vezes: 4D50F655 aggregate
```

A busca pequena, feita 200 vezes, custou muito mais do que o agrupamento, que parece pesado.

```ramos
Achei a campeã
Sem índice -> Crie. É o maior ganho
Já rápida, mas repetida demais -> Cache, ou uma busca só no lugar de cem
Ninguém sabe de onde vem -> Ponha um nome na conexão: appName
```

> [!nao] Só olhar a média
>
> Uma média de 15 ms pode esconder 1% das pessoas esperando 3 segundos. Olhe também o **máximo** e o percentil 99.

> [!atencao] De qual sistema veio?
>
> `new MongoClient(uri, { appName: "api-loja" })` aparece no log, no profiler e no `currentOp`. É uma palavra no código, e poupa a tarde em que ninguém assume a consulta.
