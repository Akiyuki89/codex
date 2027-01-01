> [!definicao]
>
> **Limite de pedidos**, ou *rate limit*, diz quantas chamadas cabem em um intervalo. No tipo **local**, a conta é feita dentro do proxy de cada cópia, sem consultar ninguém.

> [!analogia] O pote de fichas do videogame
>
> No bar, cada máquina tem um **pote com dez fichas**. Quem joga tira uma. O dono completa o pote de minuto em minuto. Pote vazio, espera. Duas máquinas são **dois potes**: ninguém confere a soma, e por isso a coisa anda depressa.

```animacao
pote-de-fichas-istio
```

## Balde de fichas

O nome técnico é *token bucket*. Três números definem o balde:

| Número | O que é |
| --- | --- |
| `max_tokens` | Quantas fichas cabem: o tamanho da rajada aceita |
| `tokens_per_fill` | Quantas entram de cada vez |
| `fill_interval` | De quanto em quanto tempo |

## A regra

O Istio não tem um campo próprio para isso. O caminho da documentação é o [EnvoyFilter](/conceitos/envoyfilter), que mexe direto na configuração do proxy:

```yaml limite.yaml
apiVersion: networking.istio.io/v1alpha3
kind: EnvoyFilter
metadata:
  name: limite-local
spec:
  workloadSelector:
    labels: { app: pedidos }            # só no serviço pedidos
  configPatches:
    - applyTo: HTTP_FILTER
      match:
        context: SIDECAR_INBOUND        # no que ENTRA no pod
        listener:
          filterChain:
            filter: { name: envoy.filters.network.http_connection_manager }
      patch:
        operation: INSERT_BEFORE
        value:
          name: envoy.filters.http.local_ratelimit
          typed_config:
            "@type": type.googleapis.com/udpa.type.v1.TypedStruct
            type_url: type.googleapis.com/envoy.extensions.filters.http.local_ratelimit.v3.LocalRateLimit
            value:
              stat_prefix: limite_local
              enable_x_ratelimit_headers: DRAFT_VERSION_03
              token_bucket: { max_tokens: 10, tokens_per_fill: 10, fill_interval: 60s }
              filter_enabled:  { default_value: { numerator: 100, denominator: HUNDRED } }
              filter_enforced: { default_value: { numerator: 100, denominator: HUNDRED } }
```

Dez fichas por minuto. O `filter_enabled` liga a conta, e o `filter_enforced` liga a **recusa**. Com o segundo em zero, ele só conta: ótimo para ensaiar.

## Quinze chamadas seguidas

```bash
kubectl exec deploy/site -- sh -c 'for i in $(seq 15); do
  curl -s -o /dev/null -w "%{http_code}\n" pedidos/get; done | uniq -c'
```

```text saída
     10 200
      5 429
```

E o que recebe quem passou do limite:

```bash
kubectl exec deploy/site -- curl -si pedidos/get
```

```text saída
HTTP/1.1 429 Too Many Requests
content-length: 18
content-type: text/plain
x-ratelimit-limit: 10
x-ratelimit-remaining: 0
x-ratelimit-reset: 6
date: Thu, 31 Dec 2026 18:03:42 GMT
server: envoy
x-envoy-upstream-service-time: 0

local_rate_limited
```

O `x-ratelimit-reset` conta em quantos segundos o pote enche. Um programa educado lê esse número e espera.

## Duas cópias, dois potes

```bash
kubectl scale deployment pedidos --replicas=2
```

```text quarenta chamadas, com duas cópias
     20 200
     20 429
```

Passaram vinte, e não dez. Cada cópia tem o seu pote. Se o número de cópias muda sozinho, o limite total muda junto. Para uma conta só, existe o [limite global](/conceitos/limite-de-pedidos-global-no-istio).

## Quando o local resolve

```ramos
O que você quer proteger?
A própria cópia de sobrecarga -> local: o limite é o que UMA aguenta
O contrato do cliente, "mil por dia" -> global: a soma importa
Um banco frágil lá atrás -> global, ou limite de conexões
```

O local não tem dependência: não há outro serviço para cair, nem espera a mais.

> [!nao] Limite igual para todos os caminhos
>
> A regra acima conta também a sonda de saúde e o arquivo pequeno. O exemplo `samples/ratelimit/local-rate-limit-service.yaml`, que vem no pacote do Istio, mostra como dar um pote para cada caminho.

> [!atencao] EnvoyFilter pede cuidado
>
> Ele mexe no interior do proxy, que muda entre versões. Guarde o arquivo com um teste (quinze chamadas, dez passam) e rode de novo a cada atualização do Istio. E ele [não vale em waypoint](/conceitos/envoyfilter).
