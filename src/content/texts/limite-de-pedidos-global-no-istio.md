> [!definicao]
>
> No limite **global**, os proxies não contam sozinhos. Antes de deixar passar, cada um pergunta a um **serviço de contagem**: "este cliente ainda pode?". A resposta vale para todas as cópias juntas.

> [!analogia] Os portões do estádio
>
> Seis portões e **uma lotação**. Se cada fiscal contasse só o seu, entrariam pessoas demais. Então todos avisam pelo rádio a mesma mesa, que soma. Custa uma palavrinha no rádio por torcedor, e a conta fecha.

```animacao
portoes-do-estadio-istio
```

## As peças

**O caminho de um pedido**

```fluxo
O pedido chega ao proxy do serviço
O proxy pergunta ao contador, com o nome do cliente
O contador soma um no Redis e compara com a regra
Dentro do limite, o pedido segue
Acima dele, o proxy responde 429
```

O contador é um programa pronto, do projeto Envoy, e vem de exemplo no pacote do Istio. Ele guarda os números em um Redis. No laboratório usei o **Valkey**, irmão do Redis que fala a mesma língua e ocupa menos.

## A regra do contador

```yaml contagem.yaml
apiVersion: v1
kind: ConfigMap
metadata:
  name: ratelimit-config
data:
  config.yaml: |
    domain: loja
    descriptors:
      - key: cliente
        value: visitante          # quem não se identificou
        rate_limit: { unit: minute, requests_per_unit: 5 }
      - key: cliente              # qualquer outro nome, um contador por nome
        rate_limit: { unit: minute, requests_per_unit: 10 }
```

```bash
kubectl apply -f contagem.yaml
kubectl apply -f samples/ratelimit/rate-limit-service.yaml
```

## O proxy passa a perguntar

São dois remendos: um põe o filtro que pergunta, o outro diz **o que** mandar na pergunta.

```yaml perguntar.yaml
apiVersion: networking.istio.io/v1alpha3
kind: EnvoyFilter
metadata:
  name: limite-global
spec:
  workloadSelector:
    labels: { app: pedidos }
  configPatches:
    - applyTo: HTTP_FILTER
      match:
        context: SIDECAR_INBOUND
        listener:
          filterChain:
            filter:
              name: envoy.filters.network.http_connection_manager
              subFilter: { name: envoy.filters.http.router }
      patch:
        operation: INSERT_BEFORE
        value:
          name: envoy.filters.http.ratelimit
          typed_config:
            "@type": type.googleapis.com/envoy.extensions.filters.http.ratelimit.v3.RateLimit
            domain: loja
            failure_mode_deny: false        # contador fora do ar: deixa passar
            timeout: 0.25s
            rate_limit_service:
              transport_api_version: V3
              grpc_service:
                envoy_grpc:
                  cluster_name: outbound|8081||ratelimit.default.svc.cluster.local
                  authority: ratelimit.default.svc.cluster.local
    - applyTo: VIRTUAL_HOST
      match:
        context: SIDECAR_INBOUND
        routeConfiguration:
          vhost: { name: "inbound|http|80" }
      patch:
        operation: MERGE
        value:
          rate_limits:
            - actions:
                - request_headers: { header_name: x-cliente, descriptor_key: cliente }
            - actions:                      # sem o cabeçalho, conta como visitante
                - header_value_match:
                    descriptor_key: cliente
                    descriptor_value: visitante
                    expect_match: false
                    headers: [{ name: x-cliente, present_match: true }]
```

## Uma conta só, com duas cópias

O serviço `pedidos` está com **duas** cópias. Quinze chamadas de cada cliente:

```text quantas passaram
ana 10 200 5 429 
beto 10 200 5 429 
sem nome 5 200 10 429 
```

Dez para a Ana e dez para o Beto, somando as duas cópias. Quem não disse o nome ficou com cinco.

## O contador caiu

```bash
kubectl scale deployment ratelimit --replicas=0
kubectl exec deploy/site -- curl -s -o /dev/null -w '%{http_code}\n' -H 'x-cliente: ana' pedidos/get
```

```text saída
200
```

A Ana já tinha gastado as dez, e mesmo assim passou. É o `failure_mode_deny: false`.

```ramos
Contador fora do ar: e agora?
Site e loja -> deixe passar; perder a conta é melhor que fechar as portas
API paga ou proteção contra abuso -> barre com failure_mode_deny true
```

## Quem disse que é a Ana?

O cabeçalho `x-cliente` do exemplo pode ser **escrito por qualquer um**. Na vida real, conte por algo conferido: o nome que veio de um [JWT validado](/conceitos/regras-a-partir-do-jwt-no-istio) ou a identidade do [mTLS](/conceitos/mtls-automatico-no-istio).

## Local, global ou os dois?

| | Local | Global |
| --- | --- | --- |
| A conta é | Por cópia | Do mesh inteiro |
| Depende de outro serviço | Não | Sim: contador e Redis |
| Espera a mais | Nenhuma | Uma ida à rede por pedido |
| Bom para | Proteger a cópia | Cota por cliente |

Muita gente usa os dois: o local, folgado, corta a avalanche antes que ela chegue ao contador.

> [!nao] Contador sem prazo
>
> Sem `timeout`, um Redis lento deixa **todos** os pedidos lentos. O limite que protege não pode ser o que derruba: dê a ele um quarto de segundo e uma decisão para quando falhar.

> [!atencao] O portão mais útil é o de fora
>
> O lugar mais comum do limite global é o [gateway de entrada](/conceitos/gateway-e-httproute-no-istio), onde o cliente chega. Barrar ali poupa o caminho inteiro. Os serviços de dentro costumam precisar só do local.
