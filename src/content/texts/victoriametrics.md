> [!definicao]
>
> O **VictoriaMetrics** é um banco de séries temporais que fala a língua do Prometheus: recebe por *remote write*, lê as mesmas páginas `/metrics` e responde consultas quase iguais. A versão simples é **um executável**, sem outras peças. Há também uma versão em cluster.

> [!analogia] A mala do comissário
>
> Duas pessoas vão para a mesma viagem com as mesmas roupas. Uma leva a mala grande, estufada. A outra **enrola**, encaixa e leva uma de mão. As roupas são as mesmas. Só que, ao abrir, uma camisa está dobrada de um jeito que você não esperava.

```animacao
mala-do-comissario
```

## Subir e receber

```bash
victoria-metrics -storageDataPath=/dados -retentionPeriod=12
```

A retenção é em **meses**, se você não puser unidade. Do lado do Prometheus:

```yaml
remote_write:
  - url: http://localhost:8428/api/v1/write
```

No Grafana, crie um data source do tipo Prometheus apontando para `http://localhost:8428`.

## Lado a lado

Os **mesmos** dados nos dois, na mesma máquina:

```text saída
                                   Prometheus   VictoriaMetrics
memória, 50 mil séries, 2 min          203 MB             83 MB
disco, oito dias da pizzaria           2.4 MB            0.9 MB
```

São medidas pequenas e curtas. Servem de pista, e não de veredito. Repita com as **suas** métricas, por alguns dias, antes de decidir. Os dois lados publicam comparações, e cada um ganha nas próprias.

## A conta que muda

Quantos pedidos falharam na última hora, na loja 1:

```promql
increase(http_requests_total{rota="/pedidos", status="500", instance="loja-1"}[1h])
```

```text saída
Prometheus       68.28451882845188
VictoriaMetrics  68
```

O Prometheus **estima** até as bordas da janela, e por isso aparecem frações. O VictoriaMetrics subtrai o que viu e devolve um número inteiro. Nenhum está errado. Mas um alerta calibrado em um pode se comportar diferente no outro, sobretudo com números pequenos.

## MetricsQL

A linguagem dele aceita o PromQL e acrescenta atalhos:

| Escrita | Faz |
| --- | --- |
| `rate(x)` | sem janela: ele escolhe conforme o gráfico |
| `topk_avg(5, x)` | os cinco maiores do período todo, sem trocar no meio |
| `x default 0` | preenche o vazio |
| `WITH (f = {rota="/pedidos"}) x{f}` | dá nome a um pedaço repetido |

São úteis, e **prendem**. Uma consulta com eles não volta para o Prometheus. Se a mudança ainda é teste, fique no PromQL puro.

## A família

- **vmagent**: só coleta e envia, leve, com fila em disco.
- **vmalert**: avalia regras, no mesmo formato das do Prometheus.
- **vmauth**: o porteiro, com usuários e destinos.
- **vmbackup**: copia os dados para o S3 com o banco no ar.

Os alertas merecem atenção: o banco sozinho **não** avalia regras. Ou o Prometheus continua fazendo isso, ou entra o `vmalert`.

## Trocar ou somar?

O começo mais seguro é somar. O Prometheus segue coletando e alertando, com 15 dias em casa, e **envia** tudo para o VictoriaMetrics, que guarda um ano. Se não gostar, apague três linhas.

- [ ] Versão gratuita cobre o que você precisa? Redução de detalhe e retenções diferentes são da paga
- [ ] Backup configurado: o disco é **local**, e não um balde
- [ ] Alertas importantes comparados nos dois por uma semana

> [!nao] Um disco só
>
> A versão simples guarda tudo em **uma** máquina. É um servidor para cuidar e copiar. Quem quer dados em armazenamento de objetos deve olhar [Thanos](/conceitos/thanos) ou [Mimir](/conceitos/grafana-mimir).

> [!atencao] Vai longe
>
> A versão de um programa só aguenta milhões de séries. Não comece pelo cluster só porque ele existe.
