> [!definicao]
>
> Um **pipeline** é o trajeto de um sinal dentro do Collector: entra por **receivers**, passa por **processors** e sai por **exporters**.

> [!analogia] A central de triagem
>
> **Receiver:** a doca onde os caminhões encostam. **Processor:** a esteira, onde alguém pesa, etiqueta e descarta o que veio errado. **Exporter:** os caminhões que saem para cada cidade.

```animacao
esteira-do-collector
```

## Primeiro declara, depois liga

```yaml otelcol.yaml
receivers:
  otlp:
    protocols:
      http:
        endpoint: 0.0.0.0:4318

processors:
  batch:

exporters:
  otlp_grpc/jaeger:
    endpoint: jaeger:4317
    tls:
      insecure: true
  debug:

service:
  pipelines:
    traces:
      receivers: [otlp]
      processors: [batch]
      exporters: [otlp_grpc/jaeger, debug]
```

O nome depois da barra, como em `otlp_grpc/jaeger`, é um apelido. Serve para ter dois do mesmo tipo.

> [!nao] Declarou e esqueceu de ligar
>
> Um componente fora de `service.pipelines` fica **desligado**, sem erro nenhum. É como comprar a esteira e deixar na caixa.

## As cinco famílias

| Família | Papel | Exemplo |
| --- | --- | --- |
| **receivers** | Entrada | `otlp`, `prometheus`, `file_log` |
| **processors** | Meio do caminho | `memory_limiter`, `batch` |
| **exporters** | Saída | `otlp_grpc`, `otlp_http`, `debug` |
| **connectors** | Ligam um pipeline a outro | `span_metrics`, `routing` |
| **extensions** | Ajudam o próprio Collector | `health_check`, `file_storage` |

> [!atencao] Os nomes mudaram
>
> As versões recentes usam `otlp_grpc`, `k8s_attributes` e `host_metrics`. Em textos antigos aparecem `otlp`, `k8sattributes` e `hostmetrics`. Confira com `otelcol components` o que a **sua** versão aceita.
