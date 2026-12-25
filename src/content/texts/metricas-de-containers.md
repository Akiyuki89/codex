```bash
docker stats --no-stream
docker stats --no-stream --format 'table {{.Name}}\t{{.CPUPerc}}\t{{.MemUsage}}'
```

`100%` de CPU é **um** núcleo. Em uma máquina de 8, pode chegar a 800%.

## Guardar o histórico

```animacao
caminho-da-metrica
```

```yaml compose.yaml
services:
  cadvisor:
    image: ghcr.io/google/cadvisor:latest
    volumes:
      - /:/rootfs:ro
      - /var/run:/var/run:ro
      - /sys:/sys:ro
      - /var/lib/docker:/var/lib/docker:ro

  prometheus:
    image: prom/prometheus
    volumes: ["./prometheus.yml:/etc/prometheus/prometheus.yml:ro"]

  grafana:
    image: grafana/grafana
    ports: ["127.0.0.1:3001:3000"]
```

```yaml prometheus.yml
scrape_configs:
  - job_name: containers
    static_configs: [{ targets: ["cadvisor:8080"] }]
  - job_name: api
    static_configs: [{ targets: ["api:3000"] }]
```

## O que vigiar

| Sinal | Alerta quando |
| --- | --- |
| Memória usada sobre o limite | Passa de 85% por minutos |
| Períodos freados de CPU | Passam de 25% |
| Reinícios | Mais de 3 em 10 minutos |
| Disco da máquina | Passa de 80% |
| Pedidos com erro e p95 | Fogem do normal |

```promql
rate(container_cpu_cfs_throttled_periods_total[5m])
  / rate(container_cpu_cfs_periods_total[5m])
```

> [!dominio]
>
> Um container pode estar com CPU baixa, memória boa e **nenhum** pedido funcionando. As duas últimas linhas da tabela vêm da aplicação, e são as que o usuário sente.

> [!sim] Seguir um pedido entre serviços
>
> Métrica diz **que** está lento. O tracing diz **onde**. Veja [OpenTelemetry e Jaeger](/conceitos/opentelemetry-e-jaeger).
