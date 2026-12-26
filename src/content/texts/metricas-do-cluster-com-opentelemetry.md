> [!definicao]
>
> O Collector também coleta números **do cluster**: consumo de cada pod, saúde dos nós e quantas réplicas estão prontas.

> [!analogia] O condomínio
>
> **kubelet_stats** é o relógio de água de cada apartamento. **host_metrics** é a caixa-d'água do prédio. **k8s_cluster** é a lista do síndico: quem está em casa e quem devia estar.

```animacao
condominio-medido
```

## Quem mede o quê

| Receiver | Mede | Onde rodar |
| --- | --- | --- |
| `kubelet_stats` | CPU, memória e rede de pods e contêineres | Um por nó |
| `host_metrics` | CPU, memória, disco e carga do nó | Um por nó |
| `k8s_cluster` | Réplicas, fases dos pods, condições dos nós | **Uma cópia só** |
| `k8s_events` | Eventos do cluster | **Uma cópia só** |

> [!nao] k8s_cluster em cada nó
>
> Todos os nós fariam a mesma pergunta à API do Kubernetes. Em vinte nós, cada número chegaria **vinte vezes**.

## Com o chart, basta ligar

```yaml valores-agente.yaml
mode: daemonset
image:
  repository: otel/opentelemetry-collector-k8s

presets:
  kubernetesAttributes:
    enabled: true
  kubeletMetrics:
    enabled: true
  hostMetrics:
    enabled: true
  logsCollection:
    enabled: true

config:
  exporters:
    otlp_grpc:
      endpoint: central-collector.observabilidade:4317
      tls:
        insecure: true
  service:
    pipelines:
      traces:
        exporters: [otlp_grpc]
      metrics:
        exporters: [otlp_grpc]
      logs:
        exporters: [otlp_grpc]
```

Cada preset acrescenta o receiver, as permissões e os volumes necessários.

## E o kube-prometheus-stack?

Ele já instala Prometheus, Grafana, alertas e coletores do cluster. Os dois podem conviver, desde que **cada número tenha um dono**.

| Dado | Quem coleta |
| --- | --- |
| Cluster e nós | kube-prometheus-stack |
| Aplicações, por OTLP | OpenTelemetry |
| Traces e logs | OpenTelemetry |

Para receber as métricas das aplicações no Prometheus do stack, ligue a entrada OTLP:

```yaml valores-prometheus.yaml
prometheus:
  prometheusSpec:
    enableOTLPReceiver: true
```

> [!sim] Pontos de partida
>
> Já tem o stack? Mantenha-o e use o OpenTelemetry para **aplicações, traces e logs**. Está começando agora? O chart `opentelemetry-kube-stack` traz tudo pelo lado do OpenTelemetry.
