> [!definicao]
>
> Um **exemplar** é um **exemplo concreto** preso a uma métrica. O histograma diz “300 pedidos levaram mais de 500 ms”, e o exemplar acrescenta “**este aqui** é um deles”, com o número do trace.

> [!analogia] A foto na estatística
>
> O relatório diz “12% das frutas chegaram amassadas”. Junto vem **a foto de uma caixa**, com o número do caminhão. A porcentagem mostra o tamanho do problema. A foto mostra **por onde começar a investigar**.

```animacao
foto-na-estatistica
```

## O caminho sem ele

O p95 subiu às 20h05. Você abre o Tempo, escolhe o horário, procura por demora e tenta adivinhar qual rastro representa a subida. Com exemplars, há pontinhos no próprio gráfico. Clicar em um deles **abre o trace**.

## Peça 1: o programa

Na hora de medir, passe o número do trace:

```py
DURACAO.labels(rota).observe(segundos, {"trace_id": trace_id})
```

Na biblioteca do Python, os exemplars só saem no formato **OpenMetrics**, que o Prometheus pede por padrão. A página de métricas passa a ter linhas assim:

```text
http_request_duration_seconds_bucket{le="1.0",rota="/pedidos"} 113.0
  # {trace_id="ec3cc7118a349ee1098ba672f4e90d06"} 0.7471767060051206 1798593246.767015
```

Tudo antes do `#` é a métrica de sempre. Depois vêm o rótulo do exemplar, o **valor medido** e a hora. Cada faixa do histograma guarda só o **mais recente**, então o custo é mínimo.

## Peça 2: o Prometheus

O armazenamento vem desligado. Ligue ao iniciar:

```bash
prometheus --config.file=prometheus.yml --enable-feature=exemplar-storage
```

E, se quiser, diga quantos guardar. Eles ficam em memória, e o mais antigo sai quando enche:

```yaml
storage:
  exemplars:
    max_exemplars: 100000
```

Para conferir, pergunte direto. Os três pedidos mais lentos que o Prometheus tem de exemplo:

```bash
curl -G http://localhost:9090/api/v1/query_exemplars \
  --data-urlencode 'query=http_request_duration_seconds_bucket{rota="/pedidos"}' \
  -d start=1798592000 -d end=1798592300
```

```text saída
800 ms  04924d539b554e339c36d7da6dc0b655
797 ms  18b073511a02ff1e2741720c5575c500
791 ms  366e6da3ec96f33c441e079a0063264d
```

## Peça 3: o Grafana

Na fonte Prometheus, em **Exemplars**, diga que o rótulo `trace_id` abre no Tempo. Por arquivo:

```yaml
datasources:
  - name: Prometheus
    type: prometheus
    url: http://prometheus:9090
    jsonData:
      exemplarTraceIdDestinations:
        - name: trace_id
          datasourceUid: tempo
```

No painel, ligue **Exemplars** nas opções da consulta. Só funciona em consultas que partem de um **histograma**, como o `histogram_quantile`.

## O destino

Abrindo o mais lento da lista:

```text saída
POST /pedidos           ████████████████████████████████████    800 ms
  conferir estoque      █                                         5 ms
  cobrar no banco       ███████████████████████████████████     789 ms
  gravar pedido                                            █      5 ms
```

Do gráfico à causa em um clique.

## Não aparece nada?

Siga a corrente, da ponta:

- [ ] `curl -H 'Accept: application/openmetrics-text' …/metrics` mostra `# {trace_id=…}`?
- [ ] O Prometheus subiu com `exemplar-storage`?
- [ ] `query_exemplars` devolve algo **naquele período**?
- [ ] O botão *Exemplars* está ligado na consulta?
- [ ] O trace ainda **existe**? Com amostragem, ele pode ter sido descartado.

O último engana muito. Se você guarda 5% dos rastros, 95% dos pontinhos levam a “trace não encontrado”. Só anexe o exemplar quando aquele trace foi **escolhido** para ser guardado. As bibliotecas do OpenTelemetry já fazem isso.

> [!nao] Não é uma amostra honesta
>
> O exemplar é o último que caiu na faixa, e não um sorteio. Serve para **investigar**. Não tire médias dele.

> [!atencao] Combina com o mapa de calor
>
> Os pontinhos sobre um [heatmap](/conceitos/heatmap-no-grafana) caem na faixa certa. Dá para escolher um lento e um rápido do mesmo minuto e comparar os dois.
