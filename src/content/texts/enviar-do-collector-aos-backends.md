> [!definicao]
>
> O **exporter** entrega os dados ao destino. Ele também guarda uma **fila** e **tenta de novo** quando o destino falha.

> [!analogia] O entregador insistente
>
> Ninguém atendeu? Ele não joga o pacote fora. Volta daqui a pouco, depois um pouco mais tarde. Mas o baú da moto tem tamanho, e chega uma hora em que ele desiste.

## O arquivo que testamos

```yaml otelcol.yaml
receivers:
  otlp:
    protocols:
      grpc:
        endpoint: 0.0.0.0:4317
      http:
        endpoint: 0.0.0.0:4318

processors:
  memory_limiter:
    check_interval: 1s
    limit_percentage: 80
    spike_limit_percentage: 20
  batch:

exporters:
  otlp_grpc/jaeger:
    endpoint: jaeger:4317
    tls:
      insecure: true
  otlp_grpc/tempo:
    endpoint: tempo:4317
    tls:
      insecure: true
  otlp_http/prometheus:
    endpoint: http://prometheus:9090/api/v1/otlp
  otlp_http/loki:
    endpoint: http://loki:3100/otlp

service:
  pipelines:
    traces:
      receivers: [otlp]
      processors: [memory_limiter, batch]
      exporters: [otlp_grpc/jaeger, otlp_grpc/tempo]
    metrics:
      receivers: [otlp]
      processors: [memory_limiter, batch]
      exporters: [otlp_http/prometheus]
    logs:
      receivers: [otlp]
      processors: [memory_limiter, batch]
      exporters: [otlp_http/loki]
```

O Prometheus só aceita OTLP se for iniciado com `--web.enable-otlp-receiver`.

> [!atencao] O insecure é só para rede local
>
> `insecure: true` desliga o TLS. Entre redes diferentes, use certificado: veja [TLS e autenticação](/conceitos/telemetria-com-tls-e-autenticacao).

## Quando o destino cai

```animacao
fila-do-entregador
```

| Situação | O que acontece |
| --- | --- |
| Queda de um minuto | A fila segura e envia depois |
| Queda longa | A fila enche e os dados novos são descartados |
| Mais de 5 minutos tentando | O padrão é desistir do lote |
| O Collector morre | A fila em memória **se perde** |

## Fila que sobrevive

```yaml
extensions:
  file_storage:
    directory: /var/lib/otelcol

exporters:
  otlp_grpc:
    endpoint: tempo:4317
    tls:
      insecure: true
    sending_queue:
      storage: file_storage
      queue_size: 5000
    retry_on_failure:
      max_elapsed_time: 0

service:
  extensions: [file_storage]
```

`max_elapsed_time: 0` significa **não desistir**. No teste, derrubamos o destino, enviamos três spans, matamos o Collector com `docker kill` e religamos os dois: **os três chegaram**.

> [!atencao] A pasta precisa existir e ser gravável
>
> A imagem oficial não roda como root, e sim com o usuário `10001`, e não tem nem `/tmp`. Monte um volume e dê a pasta a esse usuário, ou o Collector para na partida com `directory must exist`.
