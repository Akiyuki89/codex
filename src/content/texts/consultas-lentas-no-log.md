> [!definicao]
>
> Toda operação que passa de **100 ms** vira uma linha `Slow query` no log do MongoDB, com o plano usado e quanto ela examinou.

> [!analogia] Livro de reclamações
>
> Ninguém precisa ficar de plantão perguntando. Quem esperou demais **deixa escrito**: o que pediu, quanto esperou, por quê. Basta alguém **ler** de vez em quando.

```animacao
livro-de-reclamacoes-mongodb
```

## Uma linha de verdade

```js mongosh
db.pedidos.insertMany(Array.from({ length: 150000 }, (_, i) => ({ _id: i, cliente: i % 3000, obs: "portaria " + (i % 40) }))).acknowledged;
db.setProfilingLevel(0, { slowms: 10 }).ok;
db.pedidos.find({ obs: "portaria 7" }).sort({ cliente: 1 }).toArray().length;
db.setProfilingLevel(0, { slowms: 100 }).ok
```

A linha inteira tem mais de mil letras. O [jq](/conceitos/logs-do-mongodb) separa o que interessa:

```bash lentas.sh
docker logs --since 1m banco 2>&1 | jq -cR '
  fromjson? | select(.msg == "Slow query" and .attr.command.find) | .attr
  | { ms: .durationMillis, filtro: .command.filter, ordem: .command.sort, plano: .planSummary,
      olhou: .docsExamined, devolveu: .nreturned, ordenouNaMao: .hasSortStage }'
```

```bash
bash lentas.sh
```

```text saída
{
  "ms": 20,
  "filtro": {
    "obs": "portaria 7"
  },
  "ordem": {
    "cliente": 1
  },
  "plano": "COLLSCAN",
  "olhou": 150000,
  "devolveu": 101,
  "ordenouNaMao": true
}
```

## Ler em três olhadas

| Campo | Pergunta | Ruim quando |
| --- | --- | --- |
| `planSummary` | Usou índice? | `COLLSCAN` |
| `docsExamined` e `nreturned` | Leu quanto para devolver quanto? | Muito maior que o devolvido |
| `hasSortStage` | Ordenou na memória? | `true`, com muitas fichas |

```ramos
Lenta por quê?
COLLSCAN -> Crie o índice
Tem índice, mas olhou 100 mil -> O índice não serve para esse filtro. Veja a regra ESR
Olhou pouco e demorou -> Esperou: fila, trava ou disco
Só demora às vezes -> Compare a hora com backups e relatórios
```

## Mudar o limite

```yaml mongod.conf
operationProfiling:
  slowOpThresholdMs: 50
```

Muito baixo, o log cresce depressa. Dá para guardar só uma parte, com `slowOpSampleRate: 0.1`.

> [!nao] Contar só os milissegundos
>
> Uma consulta de 90 ms, chamada mil vezes por minuto, **nunca** aparece aqui. O log mostra as lentas, e não as pesadas. Some pelo formato, como em [$queryStats](/conceitos/querystats).

> [!atencao] Cinco minutos toda segunda
>
> As dez linhas mais lentas da semana, agrupadas por filtro. Quase sempre há uma nova, que entrou com a última versão. É bem mais barato achar na segunda do que na Black Friday.
