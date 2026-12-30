> [!definicao]
>
> **Remote write** é o Prometheus **enviar** cada amostra para outro sistema, logo depois de coletar. O destino pode ser Mimir, Thanos, VictoriaMetrics, um serviço de nuvem ou outro Prometheus.

> [!analogia] O diário com papel-carbono
>
> Você escreve no seu caderno, e a folha de baixo vai saindo **igual**. No fim da página, a cópia segue pelo correio. Se o correio faz greve, as cópias se empilham na mesa, em ordem, e seguem depois. Seu caderno nunca dependeu dele.

```animacao
diario-com-carbono
```

## Ligar

Três linhas de quem envia:

```yaml prometheus.yml
global:
  scrape_interval: 1s
  external_labels:
    loja: centro

scrape_configs:
  - job_name: pizzaria
    static_configs:
      - targets: ["localhost:8000"]

remote_write:
  - url: http://localhost:9091/api/v1/write
```

Para receber, usei outro Prometheus, com a opção que o deixa aceitar:

```bash
prometheus --web.enable-remote-write-receiver
```

Poucos segundos depois, no servidor central, que **não coleta nada**:

```text saída
up{instance="localhost:8000", job="pizzaria", loja="centro"} => 1
```

## E se o destino cair?

Desliguei o central por **quinze segundos**. Enquanto isso, quem envia anotou:

```text saída
samples_failed_total 0
samples_pending 238
samples_retried_total 560
```

Ele tenta de novo, com esperas cada vez maiores, sem descartar nada. Religuei e contei os pontos do período inteiro, dos dois lados:

```text saída
loja      36 pontos em 36 segundos
central   36 pontos em 36 segundos
```

O que faltava foi enviado depois, com a **hora original**.

Quem segura os dados é o **WAL**, o diário que o Prometheus já grava em disco. Ele cobre cerca de **duas horas**. Uma queda maior deixa um buraco no destino. Na loja, está tudo lá.

## Enviar só o que interessa

Muitos destinos cobram por série. Um filtro só para o envio:

```yaml
remote_write:
  - url: https://metricas.pizzaria.com/api/v1/push
    write_relabel_configs:
      - source_labels: [__name__]
        regex: "loja:.*|up|pizzaria_.*"
        action: keep
    basic_auth:
      username: loja-centro
      password_file: /etc/prometheus/senha-central
```

O detalhe fica por perto, por 15 dias. O resumo vai para longe, por anos.

## Sem guardar em casa

Se tudo vai para fora, o Prometheus não precisa do próprio banco. No modo **agente**, ele só coleta e envia:

```bash
prometheus --agent
```

Gasta bem menos memória e disco. Em troca, não consulta e **não avalia alertas**. O [Alloy](/conceitos/grafana-alloy) faz o mesmo papel.

## Puxar ou empurrar?

| | Thanos com sidecar | Remote write |
| --- | --- | --- |
| Os dados saem | em blocos, de duas em duas horas | na hora |
| Precisa alcançar a loja de fora | sim | não, é ela que sai |
| Trabalho no destino | menor | maior, recebe sem parar |

A segunda linha decide muitos casos. Lojas atrás de um roteador comum conseguem **enviar**, e ninguém consegue entrar.

## Vigiar

```promql
rate(prometheus_remote_storage_samples_failed_total[5m]) > 0
rate(prometheus_remote_storage_samples_dropped_total[5m]) > 0
```

O atraso em segundos entre o que foi coletado e o que foi enviado:

```promql
prometheus_remote_storage_queue_highest_timestamp_seconds
  - prometheus_remote_storage_queue_highest_sent_timestamp_seconds
```

O *dropped* sobe também com o seu próprio filtro. Compare com o normal, e não com zero.

- [ ] HTTPS e senha, sempre que sai da sua rede
- [ ] `external_labels` únicos em cada origem, ou as séries se misturam
- [ ] Alerta para o atraso acima de cinco minutos
- [ ] Memória: o envio acrescenta perto de 25%

> [!nao] Alertas só no destino
>
> Se a loja perde a internet, o central para de receber e de avisar. Mantenha os alertas urgentes **perto** do que eles vigiam.

> [!atencao] Ajustar a fila, por último
>
> Há uma dúzia de opções em `queue_config`. O padrão se adapta sozinho. Se a fila cresce sempre, o destino é que está lento, e nenhuma opção conserta isso.
