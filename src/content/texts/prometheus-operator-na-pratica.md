> [!definicao]
>
> O **Prometheus Operator** é um programa que roda dentro do Kubernetes e cuida do Prometheus para você. Em vez de editar um arquivo, você cria **objetos**, como “quero um Prometheus” e “vigie este serviço”. Ele transforma isso em configuração e recarrega sozinho.

> [!analogia] O maître do restaurante grande
>
> Em um bar pequeno, você grita o pedido para a cozinha. No salão com cem mesas há um **maître**: cada garçom preenche a **ficha padrão**, e ele organiza a cozinha, confere se está saindo e corrige se algo desandou. O garçom nunca entra na cozinha.

```animacao
maitre-e-as-fichas
```

## As fichas

O operator ensina ao Kubernetes alguns tipos novos de objeto. Os principais:

| Objeto | O que ele diz |
| --- | --- |
| `Prometheus` | “quero um Prometheus assim, com esta retenção” |
| `ServiceMonitor` | “visite as cópias deste serviço” |
| `PodMonitor` | “visite estes *pods*, mesmo sem serviço” |
| `PrometheusRule` | “calcule e avise segundo estas regras” |
| `Alertmanager` | “quero um Alertmanager assim” |

Tipos novos assim se chamam **CRDs**, definições de recursos personalizados.

## O que já existe no cluster

Um **Deployment** com duas cópias da API e um **Service**, o endereço fixo na frente delas:

```yaml api.yaml
apiVersion: apps/v1
kind: Deployment
metadata:
  name: api
  labels: { app: pizzaria }
spec:
  replicas: 2
  selector: { matchLabels: { app: pizzaria } }
  template:
    metadata: { labels: { app: pizzaria } }
    spec:
      containers:
        - name: api
          image: pizzaria:1
          ports:
            - { name: metricas, containerPort: 8000 }
---
apiVersion: v1
kind: Service
metadata:
  name: api
  labels: { app: pizzaria }
spec:
  selector: { app: pizzaria }
  ports:
    - { name: metricas, port: 8000 }
```

Dois detalhes vão importar: o **rótulo** `app: pizzaria` no Service e o **nome da porta**, `metricas`.

## Pedindo um Prometheus

```yaml prometheus.yaml
apiVersion: monitoring.coreos.com/v1
kind: Prometheus
metadata:
  name: casa
spec:
  replicas: 1
  version: v3.15.0
  retention: 15d
  scrapeInterval: 15s
  serviceAccountName: prometheus
  serviceMonitorSelector:
    matchLabels: { equipe: pizzaria }
```

Este objeto diz: “um Prometheus, que obedece às fichas com o rótulo `equipe: pizzaria`”.

A `serviceAccountName` é a identidade que ele usa para perguntar ao Kubernetes quem existe. Ela precisa de permissão de leitura, dada por um `ClusterRole`.

## Pedindo a vigilância

```yaml monitor.yaml
apiVersion: monitoring.coreos.com/v1
kind: ServiceMonitor
metadata:
  name: api
  labels: { equipe: pizzaria }
spec:
  selector:
    matchLabels: { app: pizzaria }
  endpoints:
    - port: metricas
      interval: 15s
```

O caminho das ligações, que é onde quase tudo dá errado:

**Quem encontra quem**

```fluxo
Prometheus | procura fichas com equipe: pizzaria
ServiceMonitor | procura serviços com app: pizzaria
Service | porta chamada metricas
Pods | as duas cópias
```

```bash
kubectl apply -f api.yaml -f prometheus.yaml -f monitor.yaml
kubectl get prometheus,servicemonitor,pods
```

```text saída
NAME                                    VERSION   DESIRED   READY   RECONCILED   AVAILABLE   AGE
prometheus.monitoring.coreos.com/casa   v3.15.0   1         1       True         True        67s

NAME                                       AGE
servicemonitor.monitoring.coreos.com/api   67s

NAME                                       READY   STATUS    RESTARTS   AGE
pod/api-cc885bb5d-h7sgc                    1/1     Running   0          67s
pod/api-cc885bb5d-p9wjn                    1/1     Running   0          67s
pod/prometheus-casa-0                      2/2     Running   0          67s
```

O *pod* `prometheus-casa-0` ninguém criou à mão. Foi o operator que leu o objeto e montou.

As duas cópias da API já são visitadas:

```text saída
{job="api", namespace="default", pod="api-cc885bb5d-p9wjn"} => 1
{job="api", namespace="default", pod="api-cc885bb5d-h7sgc"} => 1
```

E que configuração ele escreveu? Um trecho do arquivo gerado:

```yaml saída
scrape_configs:
- job_name: serviceMonitor/default/api/0
  honor_labels: false
  kubernetes_sd_configs:
  - role: endpoints
    namespaces:
      names:
      - default
  scrape_interval: 15s
  relabel_configs:
  - source_labels:
    - job
    target_label: __tmp_prometheus_job_name
  - action: keep
    source_labels:
    - __meta_kubernetes_service_label_app
    - __meta_kubernetes_service_labelpresent_app
    regex: (pizzaria);true
  - action: keep
    source_labels:
    - __meta_kubernetes_endpoint_port_name
    regex: metricas
  - source_labels:
    - __meta_kubernetes_endpoint_address_target_kind
```

São quase cem linhas, a maior parte de relabeling, que você não precisou escrever.

## Aumentando as cópias

```bash
kubectl scale deployment api --replicas=4
```

```text saída
{} => 4
```

Nenhum arquivo mudou. A descoberta do Kubernetes avisou.

## “Meu ServiceMonitor não aparece”

É a pergunta mais comum. Siga as setas do desenho, na ordem:

- [ ] O rótulo do **ServiceMonitor** combina com o `serviceMonitorSelector` do Prometheus?
- [ ] O `selector` do ServiceMonitor combina com os rótulos do **Service**, e não os dos *pods*?
- [ ] `port` traz o **nome** da porta, e não o número?
- [ ] O serviço está em outro *namespace*? Então falta o `namespaceSelector`.
- [ ] A conta do Prometheus pode ler *pods*, serviços e *endpoint slices*?

Se o operator recusou algo, o registro dele conta o motivo.

## Na vida real, instale o pacote

O **kube-prometheus-stack** é um pacote do Helm, o instalador de aplicações do Kubernetes. Ele traz o operator, o Prometheus, o Alertmanager, o Grafana, o Node Exporter, o kube-state-metrics e dezenas de painéis e alertas prontos:

```bash
helm install monitoramento \
  oci://ghcr.io/prometheus-community/charts/kube-prometheus-stack \
  --namespace monitoramento --create-namespace
```

Com ele, o Prometheus só obedece por padrão às fichas que trazem o rótulo `release: monitoramento`, o nome dado à instalação. É a primeira pegadinha de quase todo mundo.

> [!nao] Editar o que o operator gerou
>
> A configuração fica em um *Secret*. Se você mudar à mão, ele desfaz em segundos. Mude o objeto, e não o resultado.

> [!atencao] Sem volume, o histórico é passageiro
>
> O exemplo não pede armazenamento. Quando o *pod* for recriado, tudo some. Em produção, defina `storage` no objeto `Prometheus`.
