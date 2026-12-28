> [!definicao]
>
> As **métricas** do Argo CD são **números que ele publica sobre si e sobre as aplicações**, prontos para o Prometheus coletar e para você transformar em gráfico e alerta.

> [!analogia] O painel do carro
>
> Você não abre o capô a cada viagem. Olha o painel: combustível, temperatura, velocidade. Uma luz vermelha muda o seu dia. Mas um painel com quarenta luzes ninguém lê. Escolha as poucas que fazem você **parar o carro**.

```animacao
painel-do-carro-argocd
```

## Onde ficam

| Endereço, dentro do cluster | Fala de |
| --- | --- |
| `argocd-metrics:8082/metrics` | aplicações e reconciliação |
| `argocd-server-metrics:8083/metrics` | tela e API |
| `argocd-repo-server:8084/metrics` | Git e montagem |

Olhe com os próprios olhos:

```bash
kubectl port-forward -n argocd svc/argocd-metrics 8082:8082
curl -s localhost:8082/metrics | grep argocd_app_info
```

Vem uma linha por aplicação. O valor é sempre `1`; a informação está nas **etiquetas**, como `name`, `project`, `sync_status` e `health_status`.

## As que importam

| Métrica | Responde |
| --- | --- |
| `argocd_app_info` | quantas estão fora de sync ou doentes? |
| `argocd_app_sync_total` | quantos syncs, e quantos falharam? |
| `argocd_app_reconcile` | quanto tempo leva para comparar uma aplicação? |
| `argocd_git_request_total` | quantas idas ao Git? |
| `argocd_cluster_connection_status` | ele alcança cada cluster? |

## Perguntas em PromQL

```text consultas.promql
# aplicações por estado de sync
sum by (sync_status) (argocd_app_info)

# aplicações doentes
argocd_app_info{health_status="Degraded"}

# syncs que falharam na última hora
sum by (name) (increase(argocd_app_sync_total{phase!="Succeeded"}[1h]))

# 95% das comparações terminam em até quantos segundos
histogram_quantile(0.95, sum by (le) (rate(argocd_app_reconcile_bucket[5m])))
```

## Coletar e alertar

Com o [Prometheus Operator](/conceitos/prometheus-operator), um recurso diz o que coletar e outro diz quando avisar:

```yaml monitor.yaml
apiVersion: monitoring.coreos.com/v1
kind: ServiceMonitor
metadata:
  name: argocd-metrics
  namespace: argocd
spec:
  selector:
    matchLabels:
      app.kubernetes.io/name: argocd-metrics
  endpoints:
    - port: metrics
---
apiVersion: monitoring.coreos.com/v1
kind: PrometheusRule
metadata:
  name: argocd
  namespace: argocd
spec:
  groups:
    - name: argocd
      rules:
        - alert: AplicacaoForaDeSync
          expr: argocd_app_info{sync_status!="Synced"} == 1
          for: 30m
          labels:
            severity: warning
          annotations:
            summary: "{{ $labels.name }} está {{ $labels.sync_status }} há 30 minutos"
        - alert: AplicacaoDoente
          expr: argocd_app_info{health_status="Degraded"} == 1
          for: 10m
          labels:
            severity: critical
          annotations:
            summary: "{{ $labels.name }} está Degraded há 10 minutos"
```

O `for` é a paciência. Toda publicação passa alguns segundos fora de sync, e isso é normal.

O projeto do Argo CD publica um painel pronto para o Grafana. É um bom começo: importe e apague o que ninguém olha.

> [!sim] Notificação para quem publicou, alerta para quem opera
>
> A [notificação](/conceitos/notificacoes-do-argo-cd) conta um **acontecimento**: falhou agora. O alerta conta uma **situação que dura**: está assim há meia hora.

> [!nao] Alertar toda aplicação de teste
>
> O time de plantão acorda porque alguém brincava num ambiente de prévia. Filtre pelo projeto: a etiqueta `project` está na métrica.

> [!atencao] O silêncio também é sinal
>
> Se o Argo CD morrer, as métricas somem, e nenhum dos alertas acima dispara: não há número para comparar. Crie um alerta para a **ausência**, com `absent(argocd_app_info)`.
