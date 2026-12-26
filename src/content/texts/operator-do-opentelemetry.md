> [!definicao]
>
> O **chart do Helm** instala um Collector pronto. O **Operator** é um programa que fica no cluster e cria Collectors a partir de um recurso do Kubernetes, além de instrumentar pods.

> [!analogia] Móvel pronto ou marceneiro
>
> O **chart** é o móvel na caixa: você escolhe a cor e monta. O **Operator** é um marceneiro que mora no prédio: você entrega o desenho, ele faz, conserta e refaz quando o desenho muda.

## Qual usar

```ramos
Precisa de...
Um Collector simples -> Chart do Collector
Vários Collectors, com configurações diferentes -> Operator
Instrumentar apps sem mudar a imagem -> Operator
```

## O Operator

```bash
helm repo add open-telemetry \
  https://open-telemetry.github.io/opentelemetry-helm-charts

helm install operador open-telemetry/opentelemetry-operator \
  --namespace observabilidade --create-namespace \
  --set admissionWebhooks.certManager.enabled=false \
  --set admissionWebhooks.autoGenerateCert.enabled=true
```

As duas últimas linhas fazem o chart gerar o certificado. Se você já tem o **cert-manager**, retire-as.

## O Collector como recurso

```yaml coletor.yaml
apiVersion: opentelemetry.io/v1beta1
kind: OpenTelemetryCollector
metadata:
  name: central
  namespace: observabilidade
spec:
  mode: deployment
  replicas: 2
  config:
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
      batch: {}
    exporters:
      debug: {}
    service:
      pipelines:
        traces:
          receivers: [otlp]
          processors: [memory_limiter, batch]
          exporters: [debug]
```

```bash
kubectl apply -f coletor.yaml
kubectl get pods,svc -n observabilidade
```

O Operator cria as cópias e o Service **`central-collector`**. O endereço para as aplicações fica `http://central-collector.observabilidade:4318`.

> [!atencao] Repare no nome
>
> O Service leva o sufixo `-collector`. Apontar para `central` não encontra ninguém.
