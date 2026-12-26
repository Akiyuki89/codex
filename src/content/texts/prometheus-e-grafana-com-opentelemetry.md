> [!definicao]
>
> O **Prometheus** guarda e consulta métricas. O **Grafana** desenha. O OpenTelemetry só entrega os números.

> [!analogia] O caderno e o quadro
>
> O Prometheus é o caderno onde os números são anotados a cada poucos segundos. O Grafana é o quadro na parede, que lê o caderno e desenha a curva.

## Ligando

```bash
docker run --rm -p 9090:9090 \
  -v "$PWD/prometheus.yml:/etc/prometheus/prometheus.yml:ro" \
  prom/prometheus:v3.15.0 \
  --config.file=/etc/prometheus/prometheus.yml \
  --web.enable-otlp-receiver
```

```yaml prometheus.yml
otlp:
  promote_resource_attributes:
    - service.name
    - deployment.environment.name
```

`promote_resource_attributes` transforma esses atributos em rótulos de cada série. Sem isso, eles ficam em uma métrica à parte, a `target_info`.

> [!atencao] A entrada OTLP não tem senha
>
> Ao ligar `--web.enable-otlp-receiver`, qualquer um que alcance a porta pode **gravar** métricas. Deixe na rede interna.

## Como os nomes mudam

| No OpenTelemetry | No Prometheus |
| --- | --- |
| `loja.pedidos.criados` (contador) | `loja_pedidos_criados_total` |
| `http.server.request.duration` em `s` | `http_server_request_duration_seconds_bucket`, `_sum` e `_count` |
| Atributo `http.route` | Rótulo `http_route` |
| `service.name` | Rótulo `job` |

## Os três gráficos que importam

```promql Quantidade por segundo
sum by (job) (rate(http_server_request_duration_seconds_count[5m]))
```

```promql Porcentagem de erro
sum by (job) (rate(http_server_request_duration_seconds_count{http_response_status_code=~"5.."}[5m]))
/
sum by (job) (rate(http_server_request_duration_seconds_count[5m]))
```

```promql Percentil 95
histogram_quantile(0.95, sum by (le, job) (rate(http_server_request_duration_seconds_bucket[5m])))
```

## Métricas a partir de traces

O connector `span_metrics` conta e mede os spans dentro do Collector. Serve para serviços que só emitem traces:

```yaml
connectors:
  span_metrics:
    dimensions:
      - name: http.route

service:
  pipelines:
    traces:
      receivers: [otlp]
      exporters: [span_metrics, otlp_grpc/tempo]
    metrics:
      receivers: [span_metrics]
      exporters: [otlp_http/prometheus]
```

> [!atencao] Conte antes de amostrar
>
> Se a amostragem vier antes, a métrica conta só o que sobrou. Coloque `span_metrics` em um pipeline **sem** amostragem.
