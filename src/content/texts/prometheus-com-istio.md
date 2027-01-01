> [!definicao]
>
> O Istio **mede**, e o **Prometheus** passa de tempos em tempos **recolhendo** os números e guarda a história. Sem ele, cada proxy só sabe o que contou desde que nasceu, e esquece tudo quando reinicia.

> [!analogia] O leiturista da conta de luz
>
> O relógio de cada casa conta sozinho e não manda nada para ninguém. Uma vez por mês passa o **leiturista**, anota o número e vai para a próxima casa. A conta sai da **diferença** entre duas anotações. Se a casa trocou de relógio, ele percebe que o número voltou a zero.

```animacao
leiturista-da-luz-istio
```

## Onde ele recolhe

A injeção do sidecar escreve um endereço no próprio pod:

```bash
kubectl get pod -l app=pedidos -o json | jq '.items[0].metadata.annotations
  | with_entries(select(.key | startswith("prometheus.io")))'
```

```text saída
{
  "prometheus.io/path": "/stats/prometheus",
  "prometheus.io/port": "15020",
  "prometheus.io/scrape": "true"
}
```

O Prometheus do pacote procura essas anotações e vai atrás. Veja a lista de casas que ele visita:

```bash
kubectl exec deploy/site -- curl -s prometheus.istio-system:9090/api/v1/targets |
  jq -r '.data.activeTargets[] | [.labels.job, .labels.pod // .labels.instance, .health] | @tsv' | sort
```

```text saída
pods               frete-v1-58f9b5b999-rmggr  up
pods               frete-v2-6fdfc68c8f-tb6ns  up
pods               istio-cni-node-xdd5s       up
pods               istiod-8bfdb8bb5-hhrtp     up
pods               pedidos-764566cbc-j4kj9    up
pods               site-79977674f5-69jnb      up
pods               ztunnel-tc6jl              up
service-endpoints  10.244.0.33:9153           up
service-endpoints  10.244.0.35:9153           up
prometheus         localhost:9090             up
```

## Duas métricas em uma porta

Se o seu programa já tinha métricas próprias, em `/metrics`, elas não se perdem. O agente do sidecar busca as do programa, junta com as do Envoy e entrega **tudo** na 15020. Chama-se *metrics merging*, e vem ligado.

**Uma coleta**

```fluxo
O Prometheus pede /stats/prometheus na porta 15020
O agente pergunta ao Envoy
O agente pergunta ao programa, na porta que ele declarou
Devolve tudo em uma página só
```

Vantagem: o Prometheus coleta mesmo com o mTLS estrito, porque essa porta não passa por ele. O preço é que os números viajam **sem cifra**. Desde o Istio 1.31, a anotação `prometheus.istio.io/scrape-targets` aceita mais de uma porta por pod.

## O addon não é para produção

| | `samples/addons` | Produção |
| --- | --- | --- |
| Disco | Nenhum: reiniciou, perdeu | Volume, ou envio para um arquivo externo |
| Acesso | Aberto para o cluster | Senha ou proxy de login |
| Descoberta | Anotações | [Prometheus Operator](/conceitos/prometheus-operator) |
| Tamanho | Um pod pequeno | Medido pela quantidade de séries |

Com o Operator, o pacote traz um `PodMonitor` para os proxies e um `ServiceMonitor` para o istiod:

```bash
grep -E '^kind|^  name:' samples/addons/extras/prometheus-operator.yaml
```

```text saída
kind: PodMonitor
  name: envoy-stats-monitor
kind: ServiceMonitor
  name: istio-component-monitor
```

## Somar antes de guardar

Cada pod gera a sua coleção de números, e quase ninguém pergunta por **pod**. Uma *recording rule* calcula a soma a cada quinze segundos e guarda só ela, sob outro nome:

```yaml regras.yaml
groups:
  - name: istio-por-servico
    interval: 15s
    rules:
      - record: servico:istio_requests:rate5m
        expr: |
          sum by (destination_service_name, destination_service_namespace, response_code) (
            rate(istio_requests_total{reporter="destination"}[5m]))
      - record: servico:istio_latencia_ms:p95_5m
        expr: |
          histogram_quantile(0.95, sum by (destination_service_name, le) (
            rate(istio_request_duration_milliseconds_bucket{reporter="destination"}[5m])))
```

Confira o arquivo antes de entregar, com a ferramenta que vem na própria imagem:

```bash
kubectl exec -i -n istio-system deploy/prometheus -c prometheus-server -- \
  sh -c 'cat > /tmp/r.yaml && promtool check rules /tmp/r.yaml' < regras.yaml
```

```text saída
Checking /tmp/r.yaml
  SUCCESS: 2 rules found
```

A documentação recomenda esse arranjo para meshes grandes: um Prometheus dentro do cluster, com poucas **horas** de história, e outro fora, que puxa só as somas e guarda meses.

```ramos
Quanto guardar?
Números por pod -> horas: servem para investigar agora
Somas por serviço -> meses: servem para tendência e metas
```

> [!nao] Apontar a coleta para a porta do Envoy e perder o programa
>
> A 15090 entrega só o Envoy. Quem troca as anotações à mão por ela descobre semanas depois que as métricas do **negócio** sumiram. Use a 15020.

> [!atencao] O leiturista passa na 15020
>
> A injeção já escreve o endereço, e a porta junta proxy e programa. O addon é de estudo. Em produção, some por serviço antes de guardar por muito tempo.
