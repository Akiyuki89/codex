> [!definicao]
>
> Um **receiver** é uma entrada do Collector. Alguns **esperam** os dados chegarem. Outros **vão buscar**.

> [!analogia] As docas do armazém
>
> Em uma doca, os caminhões encostam sozinhos. Em outra, a equipe sai com a van para buscar encomendas de quem não tem caminhão.

## Os mais usados

| Receiver | Jeito | Para quê |
| --- | --- | --- |
| `otlp` | Espera | Aplicações com OpenTelemetry |
| `prometheus` | Busca | Páginas `/metrics` que já existem |
| `host_metrics` | Busca | CPU, memória, disco e rede da máquina |
| `file_log` | Busca | Arquivos de log |
| `kafka` | Busca | Telemetria que passa por um tópico |
| `jaeger` e `zipkin` | Espera | Aplicações antigas, ainda não migradas |

## Exemplo com três entradas

```yaml
receivers:
  otlp:
    protocols:
      grpc:
        endpoint: 0.0.0.0:4317
      http:
        endpoint: 0.0.0.0:4318

  prometheus:
    config:
      scrape_configs:
        - job_name: legado
          scrape_interval: 30s
          static_configs:
            - targets: ["sistema-antigo:9100"]

  file_log:
    include: [/var/log/loja/*.log]
    operators:
      - type: json_parser
        timestamp:
          parse_from: attributes.time
          layout_type: epoch
          layout: ms

service:
  pipelines:
    metrics:
      receivers: [otlp, prometheus]
      exporters: [debug]
    logs:
      receivers: [otlp, file_log]
      exporters: [debug]

exporters:
  debug:
```

> [!sim] Migração sem susto
>
> Quem ainda envia no formato do Jaeger ou do Zipkin continua enviando. O Collector recebe o formato antigo e entrega **OTLP** do outro lado.

> [!atencao] Dois Collectors raspando o mesmo alvo
>
> Se você sobe duas cópias com o receiver `prometheus` igual, cada número é coletado duas vezes. No Kubernetes, o **Target Allocator** divide os alvos entre as cópias.
