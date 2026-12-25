> [!analogia]
>
> Em vez de ligar para a central e pedir "incluam a minha casa na rota", você cola um **adesivo na caixa de correio**. O operator passa, vê e inclui.

```bash
helm upgrade --install monitoramento \
  oci://ghcr.io/prometheus-community/charts/kube-prometheus-stack \
  -n monitoring --create-namespace
kubectl port-forward -n monitoring svc/monitoramento-grafana 3000:80
```

```yaml
apiVersion: monitoring.coreos.com/v1
kind: ServiceMonitor
metadata:
  name: api
  namespace: loja
  labels:
    release: monitoramento        # sem isto, ele é ignorado
spec:
  selector:
    matchLabels:
      app: api                    # a label do Service
  endpoints:
    - port: http                  # o NOME da porta do Service
      path: /metrics
      interval: 30s
---
apiVersion: monitoring.coreos.com/v1
kind: PrometheusRule
metadata:
  name: api
  namespace: loja
  labels:
    release: monitoramento
spec:
  groups:
    - name: api
      rules:
        - alert: ApiComErros
          expr: |
            sum(rate(http_requests_total{service="api",status=~"5.."}[5m]))
              / sum(rate(http_requests_total{service="api"}[5m])) > 0.02
          for: 5m
          labels: { severity: critical }
          annotations:
            summary: "Mais de 2% de erros na API"
            runbook_url: https://wiki.exemplo.com/runbooks/api-erros
```

## Não apareceu?

1. A label `release` está no monitor?
2. O `selector` bate com as labels do **Service**, e não com as do pod?
3. A porta do Service tem **nome**?
4. Uma NetworkPolicy está bloqueando o Prometheus?

> [!atencao] Disco e retenção
>
> Sem um volume, o histórico some quando o pod é recriado. Defina o armazenamento e por quantos dias guardar.
