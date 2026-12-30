> [!definicao]
>
> Uma **cola** para ter aberta ao lado. Cada linha traz a pergunta e a consulta. Troque os nomes pelos seus. A explicação de cada assunto está no artigo ligado.

> [!analogia] O livrinho de frases do turista
>
> Ele não ensina a gramática. Ensina “onde fica o banheiro?” e “a conta, por favor”. Resolve o dia. E, de tanto usar, você começa a entender **por que** a frase é assim.

```animacao
livrinho-do-turista
```

## Escolher séries

| Pergunta | Consulta |
| --- | --- |
| só uma rota | `http_requests_total{rota="/pedidos"}` |
| tudo menos uma | `http_requests_total{rota!="/cardapio"}` |
| erros 5xx | `http_requests_total{status=~"5.."}` |
| duas rotas | `http_requests_total{rota=~"/pedidos\|/cardapio"}` |
| como era há um dia | `pizzaria_forno_ocupado offset 1d` |

## Contadores

| Pergunta | Consulta |
| --- | --- |
| pedidos por segundo | `sum(rate(http_requests_total[5m]))` |
| por rota | `sum by (rota) (rate(http_requests_total[5m]))` |
| quantos na última hora | `sum(increase(http_requests_total[1h]))` |
| o programa reiniciou? | `changes(process_start_time_seconds[1d]) > 0` |

Sobre janelas: [rate, irate e increase](/conceitos/rate-irate-e-increase).

## Proporções

Porcentagem de erro:

```promql
100 * sum(rate(http_requests_total{status=~"5.."}[5m]))
    / sum(rate(http_requests_total[5m]))
```

Por loja, mantendo o label **dos dois lados**:

```promql
100 * sum by (instance) (rate(http_requests_total{status=~"5.."}[5m]))
    / sum by (instance) (rate(http_requests_total[5m]))
```

## Demora

O tempo que 95% não passam:

```promql
histogram_quantile(0.95,
  sum by (le) (rate(http_request_duration_seconds_bucket[5m])))
```

A média, para comparar:

```promql
sum(rate(http_request_duration_seconds_sum[5m]))
  / sum(rate(http_request_duration_seconds_count[5m]))
```

Porcentagem abaixo de meio segundo, a base de um SLO:

```promql
100 * sum(rate(http_request_duration_seconds_bucket{le="0.5"}[5m]))
    / sum(rate(http_request_duration_seconds_count[5m]))
```

## Medidores

| Pergunta | Consulta |
| --- | --- |
| média do dia | `avg_over_time(pizzaria_forno_ocupado[1d])` |
| pico do dia | `max_over_time(pizzaria_forno_ocupado[1d])` |
| quanto está cheio | `pizzaria_forno_ocupado / pizzaria_forno_vagas` |
| ritmo de mudança | `deriv(node_filesystem_avail_bytes[1h])` |
| diferença em uma hora | `delta(node_filesystem_avail_bytes[1h])` |

## Ordenar e contar

| Pergunta | Consulta |
| --- | --- |
| as três rotas mais usadas | `topk(3, sum by (rota) (rate(http_requests_total[5m])))` |
| quantas cópias no ar | `count(up{job="pizzaria"} == 1)` |
| porcentagem no ar | `100 * avg(up{job="pizzaria"})` |
| cópias por versão | `count by (versao) (pizzaria_info)` |

## Comparar com antes

Hoje contra a semana passada, em porcentagem:

```promql
100 * (
  sum(rate(http_requests_total[1h]))
    / sum(rate(http_requests_total[1h] offset 1w)) - 1
)
```

## Prever

O disco acaba em quatro dias, no ritmo das últimas seis horas?

```promql
predict_linear(node_filesystem_avail_bytes[6h], 4 * 86400) < 0
```

## Máquina

| Pergunta | Consulta |
| --- | --- |
| processador em uso, % | `100 * (1 - avg by (instance) (rate(node_cpu_seconds_total{mode="idle"}[5m])))` |
| memória em uso, % | `100 * (1 - node_memory_MemAvailable_bytes / node_memory_MemTotal_bytes)` |
| disco em uso, % | `100 * (1 - node_filesystem_avail_bytes / node_filesystem_size_bytes)` |

## Alertas

| Situação | Consulta |
| --- | --- |
| alvo caiu | `up == 0` |
| alvo **sumiu** da lista | `absent(up{job="pizzaria"})` |
| zero em vez de vazio | `sum(rate(http_requests_total{status="503"}[5m])) or vector(0)` |
| só com movimento | `erros > 0.05 and pedidos > 1` |
| nada mudou em 10 min | `changes(pizzaria_forno_ocupado[10m]) == 0` |

A linha “só com movimento” é um modelo: `erros` e `pedidos` são as suas consultas.

## Saúde do Prometheus

| Pergunta | Consulta |
| --- | --- |
| séries ativas | `prometheus_tsdb_head_series` |
| métricas com mais séries | `topk(10, count by (__name__) ({__name__!=""}))` |
| alvos mais lentos | `topk(5, scrape_duration_seconds)` |

## Sintaxe em um minuto

- `[5m]` depois do nome pega um **período**. Só funções como `rate` aceitam.
- `by (x)` mantém só o label x; `without (x)` tira só ele.
- `s`, `m`, `h`, `d`, `w`: segundos, minutos, horas, dias, semanas.
- `and`, `or`, `unless`: junta, completa, exclui.
- `on (x)`: compara os dois lados só por x.
- `group_left`: vários da esquerda para um da direita.

## Se veio vazio

1. Só o nome, sem filtros. Existe?
2. Um filtro por vez.
3. A janela tem **duas** coletas?
4. Os dois lados da conta têm os **mesmos** labels?

O passo a passo está em [Métricas que somem](/conceitos/metricas-que-somem).

> [!nao] Copiar sem trocar
>
> Os nomes daqui são da pizzaria. O seu programa pode usar `route`, `method` e `code`. Olhe a sua página `/metrics` antes.

> [!atencao] Faça a sua
>
> Guarde em uma recording rule, ou em um painel de biblioteca, as cinco consultas que a sua equipe mais usa. A melhor cola é a que já está no lugar.
