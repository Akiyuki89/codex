> [!definicao]
>
> Os **quatro sinais de ouro** são as medidas que uma equipe olha primeiro: **tráfego** (quanto chega), **erros** (quanto falha), **latência** (quanto demora) e **saturação** (quão perto do limite está).

> [!analogia] A lanchonete vista da calçada
>
> Sem entrar, você sabe como vai a lanchonete. **Quanta gente entra** por minuto. Quantos **saem reclamando**. Quanto tempo até o lanche chegar. E se há **mesa livre**. Quatro olhadas, e nenhuma pergunta ao cozinheiro.

```animacao
lanchonete-da-calcada-istio
```

## O movimento

O `site` chamou os dois serviços por um minuto, com alguns erros e algumas demoras no `pedidos`. Uma função para perguntar ao Prometheus:

```bash
pergunta() {
  kubectl exec deploy/site -- curl -s prometheus.istio-system:9090/api/v1/query \
    --data-urlencode "query=$1" |
  jq -r '.data.result[] | "\(.metric.destination_service_name)  \(.value[1])"'
}
```

## 1. Tráfego: quantos por segundo?

```bash
pergunta 'sum by (destination_service_name) (
  rate(istio_requests_total{reporter="destination"}[1m]))'
```

```text pedidos por segundo
frete  2.822
pedidos  3
```

## 2. Erros: que parte falhou?

Uma **fração**, e não uma quantidade. Dez erros em dez mil é uma coisa; em vinte, é outra.

```bash
pergunta '100 * sum by (destination_service_name) (
      rate(istio_requests_total{reporter="destination", response_code=~"5.."}[1m]))
  / sum by (destination_service_name) (
      rate(istio_requests_total{reporter="destination"}[1m]))'
```

```text porcentagem de erro
pedidos  8.889
```

O `frete` não aparece porque não teve erro nenhum: sem erro, não há número para dividir. Em um painel, acrescente `or on() vector(0)` ou trate a falta como zero.

## 3. Latência: quanto demora para os azarados?

```bash
pergunta 'histogram_quantile(0.95, sum by (destination_service_name, le) (
  rate(istio_request_duration_milliseconds_bucket{reporter="destination"}[1m])))'
```

```text em milissegundos: metade em até, 95% em até, 99% em até
p50
   frete  0.252
   pedidos  0.259
p95
   frete  0.478
   pedidos  0.492
p99
   frete  0.499
   pedidos  855
```

A média esconderia os pedidos de um segundo no meio de centenas de pedidos rápidos. O p99 os mostra. O número é aproximado: ele cai **dentro de uma gaveta** do histograma, e as gavetas de cima são largas.

## 4. Saturação: falta quanto para lotar?

Este o Istio não sabe, porque o proxy não vê a CPU do programa. Junte com as medidas do próprio Kubernetes:

```text perguntas para o Prometheus
# CPU usada, como parte do limite de cada contêiner
sum by (pod) (rate(container_cpu_usage_seconds_total{namespace="default"}[5m]))
  / sum by (pod) (kube_pod_container_resource_limits{resource="cpu", namespace="default"})

# pedidos recusados por falta de vaga no proxy
sum by (destination_service_name) (
  rate(istio_requests_total{response_flags="UO"}[5m]))
```

A primeira depende do `kube-state-metrics`, que não vem com o Istio. A segunda só conta algo se você tiver posto [limites de conexão](/conceitos/limite-de-conexoes-e-filas-no-istio).

## Ler os quatro juntos

```ramos
O que está acontecendo?
Tráfego sobe, latência sobe, erro zero -> está enchendo: aumente as cópias
Tráfego igual, erro sobe -> versão nova ou dependência quebrada
Tráfego cai de repente, sem erro -> o problema é ANTES: DNS, gateway, cliente
Latência sobe só no p99 -> uma cópia doente, ou alguns pedidos pesados
```

O terceiro caso é o mais traiçoeiro: nada fica vermelho, porque quem falhou nem chegou.

> [!nao] Contar 404 como erro do serviço
>
> `4..` costuma ser erro de **quem pediu**: endereço errado, login vencido. Se entrar na mesma conta, um robô perdido acende o alarme da madrugada. Conte `5..` como falha e olhe os `4..` em separado.

> [!atencao] Quatro olhadas da calçada
>
> Tráfego, erro e latência saem do Istio com três consultas que servem para qualquer serviço. A saturação vem do Kubernetes. Olhe os quatro juntos antes de concluir.
