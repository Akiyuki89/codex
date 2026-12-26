> [!definicao]
>
> **Longa duração** é guardar telemetria por meses ou anos. Para o custo caber, você guarda **menos detalhe** e usa armazenamento **mais barato** com o passar do tempo.

> [!analogia] Fotos do celular
>
> As da semana ficam no aparelho, em tamanho cheio. As do ano vão para a nuvem. As de dez anos atrás viram um álbum com as **melhores**. Você não paga pelo espaço de mil fotos do mesmo almoço.

```animacao
fotos-do-celular
```

## Um plano de retenção

| Dado | Detalhado | Resumido |
| --- | --- | --- |
| Traces | 7 a 14 dias | Só erros, por 30 dias |
| Logs | 15 a 30 dias | Auditoria, conforme a lei |
| Métricas | 15 a 30 dias | Médias por hora, por 1 ano ou mais |

São pontos de partida. O prazo certo depende do seu contrato e da legislação.

## Métricas: remote write

```yaml prometheus.yml
remote_write:
  - url: https://mimir.exemplo.com/api/v1/push
    authorization:
      credentials_file: /etc/prometheus/token
```

O Prometheus continua respondendo pelos dados recentes. O **Mimir** ou o **Thanos** guardam o histórico no S3. O Collector também faz isso direto, com o exporter `prometheus_remote_write`.

## Traces: ingestão no Tempo

```yaml tempo.yaml
storage:
  trace:
    backend: s3
    s3:
      bucket: traces-da-loja
      endpoint: s3.sa-east-1.amazonaws.com
```

## Tudo em SQL: ClickHouse

```yaml
exporters:
  clickhouse:
    endpoint: tcp://clickhouse:9000
    database: otel
    ttl: 720h
```

```sql Rotas mais lentas da semana
SELECT
  SpanAttributes['http.route'] AS rota,
  quantile(0.95)(Duration) / 1e6 AS p95_ms,
  count() AS total
FROM otel_traces
WHERE Timestamp > now() - INTERVAL 7 DAY
  AND ServiceName = 'pedidos'
GROUP BY rota
ORDER BY p95_ms DESC
LIMIT 10;
```

| Caminho | Bom para | Preço a pagar |
| --- | --- | --- |
| Tempo, Loki e Mimir no S3 | Quem vive no Grafana | Três sistemas para operar |
| ClickHouse | Perguntas livres em SQL | Operar um banco analítico |
| Serviço gerenciado | Não operar nada | A conta mensal |

> [!sim] A decisão que mais economiza
>
> Antes de trocar de banco, **colete menos**: amostre traces, corte atributos inúteis e reduza a cardinalidade.
