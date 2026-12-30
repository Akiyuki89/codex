> [!definicao]
>
> Achar as **séries mais pesadas** é descobrir quais métricas, e quais **labels** dentro delas, ocupam mais lugar no Prometheus. Quase sempre são pouquíssimas: três ou quatro nomes respondem por mais da metade.

> [!analogia] O disco cheio do celular
>
> “Sem espaço.” Você não apaga foto por foto. Abre a tela de **armazenamento**, e lá está: um aplicativo de vídeo com 40 GB. Dez segundos olhando a lista certa valem mais do que uma hora apagando.

```animacao
armazenamento-do-celular
```

## O jeito rápido: TSDB status

No Prometheus, **Status**, **TSDB status**. São quatro listas prontas: métricas com mais séries, labels com mais valores, labels que gastam mais memória e pares mais comuns.

Pela API, as quatro maiores métricas:

```bash
curl -s 'http://localhost:9090/api/v1/status/tsdb?limit=4' \
  | jq -r '.data.seriesCountByMetricName[] | "\(.value)  \(.name)"'
```

```text saída
2400  entregas_total
120  forno_segundos_bucket
80  estoque
9  http_requests_total
```

A primeira é vinte vezes a segunda. E os labels com mais valores:

```text saída
1740  pedido
80  item
60  entregador
40  bairro
```

`pedido` com mais de mil valores. Já dá para desconfiar.

## Qual label multiplica?

A métrica está achada. Agora, quantos valores tem **cada** label dela?

```promql
count(count by (pedido) (entregas_total))
```

Repetindo para os três:

```text saída
bairro      40
entregador  60
pedido      1740
```

E o que sobraria sem o culpado? O `without` responde antes de mexer em qualquer coisa:

```text saída
hoje:             2400
sem pedido:       2400
só por bairro:    40
```

Surpresa: tirar o `pedido` **não ajudou**. Cada par de bairro e entregador tem um pedido só, **por enquanto**. Amanhã, com pedidos novos, ele será o pior de todos. Hoje, quem multiplica é bairro vezes entregador. Alguém consulta entregas por entregador **e** bairro? Se não, 40 séries bastam.

## Por consulta

As listas acima mostram a **cabeça** do banco, as últimas horas. Em PromQL dá para separar por origem:

```promql
topk(10, count by (__name__) ({__name__!=""}))
topk(10, count by (job) ({__name__!=""}))
```

São consultas **pesadas**, porque leem todas as séries. Rode uma vez, e não em um painel.

## No disco

Para os dias que já foram gravados, com o Prometheus no ar:

```bash
promtool tsdb analyze /prometheus
```

Ele lê um bloco e mostra, entre outras, os labels com maior **churn**.

## Churn: as que nascem e morrem

*Churn* é a troca: séries que duram pouco e dão lugar a outras. Um pod novo a cada publicação, um `id` de sessão. Num instante qualquer há só mil, e ao longo do dia passaram **cinquenta mil**. Para ver o ritmo:

```promql
rate(prometheus_tsdb_head_series_created_total[1h]) * 3600
```

Se esse número é alto e o total de séries está parado, é churn.

## Decidir

- [ ] Alguém **usa**? Procure o nome nos dashboards e nas regras.
- [ ] Ninguém: `drop` no `metric_relabel_configs`.
- [ ] Usam sem aquele label: tire-o **no programa**.
- [ ] Usam tudo, só que raramente: talvez seja **log**.

> [!nao] Descartar pelo tamanho
>
> A maior métrica pode ser a mais útil. Um histograma de demora por rota custa caro e **vale**. Corte o que ninguém olha.

> [!atencao] Tire uma foto por mês
>
> Guarde a lista das dez maiores. Comparar com a do mês passado mostra o que está crescendo muito antes de doer.
