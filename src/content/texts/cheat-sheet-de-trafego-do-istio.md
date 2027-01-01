> [!definicao]
>
> Trechos prontos de rotas e políticas. Todos foram aceitos por um cluster com Istio 1.32 e Gateway API 1.7. Troque os nomes e apague o que não usar.

## O mesmo pedido, nas duas línguas

| Quero | VirtualService | HTTPRoute |
| --- | --- | --- |
| Peso | `route[].weight` | `backendRefs[].weight` |
| Por caminho | `match[].uri` | `matches[].path` |
| Por cabeçalho | `match[].headers` | `matches[].headers` |
| Prazo | `timeout` | `timeouts.request` |
| Nova tentativa | `retries` | `retry` |
| Redirecionar | `redirect` | filtro `RequestRedirect` |
| Trocar o caminho | `rewrite` | filtro `URLRewrite` |
| Cabeçalhos | `headers` | filtro `RequestHeaderModifier` |
| Copiar | `mirror` | filtro `RequestMirror` |
| Atraso e erro de ensaio | `fault` | Não tem |

## VirtualService completo

```yaml vs.yaml
apiVersion: networking.istio.io/v1
kind: VirtualService
metadata: { name: frete }
spec:
  hosts: [frete]
  http:
    - name: beta # cabeçalho
      match: [{ headers: { x-beta: { exact: "sim" } } }]
      route: [{ destination: { host: frete, subset: v2 } }]
    - name: antigo # redirecionar
      match: [{ uri: { prefix: /v0/ } }]
      redirect: { uri: /, redirectCode: 302 }
    - name: principal # peso, prazo, tentativa, espelho
      timeout: 3s
      retries: { attempts: 2, perTryTimeout: 1s, retryOn: "connect-failure,refused-stream,503" }
      mirror: { host: frete, subset: v2 }
      mirrorPercentage: { value: 5 }
      route:
        - { destination: { host: frete, subset: v1 }, weight: 90 }
        - { destination: { host: frete, subset: v2 }, weight: 10 }
```

## HTTPRoute completo

```yaml httproute.yaml
apiVersion: gateway.networking.k8s.io/v1
kind: HTTPRoute
metadata: { name: pedidos }
spec:
  parentRefs: [{ group: "", kind: Service, name: pedidos, port: 80 }] # dentro do mesh
  # parentRefs: [{ name: meu-gateway }]                               # vindo de fora
  rules:
    - matches: [{ path: { type: PathPrefix, value: /api }, method: GET }]
      filters:
        - { type: URLRewrite, urlRewrite: { path: { type: ReplacePrefixMatch, replacePrefixMatch: / } } }
        - { type: RequestHeaderModifier, requestHeaderModifier: { set: [{ name: x-canal, value: web }], remove: [x-interno] } }
      timeouts: { request: 3s }
      retry: { attempts: 2, codes: [503], backoff: 100ms }
      backendRefs: [{ name: pedidos-v1, port: 80, weight: 90 }, { name: pedidos-v2, port: 80, weight: 10 }]
```

## DestinationRule completo

```yaml dr.yaml
apiVersion: networking.istio.io/v1
kind: DestinationRule
metadata: { name: frete }
spec:
  host: frete
  trafficPolicy:
    loadBalancer:
      simple: LEAST_REQUEST
      warmup: { duration: 30s }
    connectionPool:
      tcp: { maxConnections: 200, connectTimeout: 2s }
      http: { http1MaxPendingRequests: 100, http2MaxRequests: 500, idleTimeout: 60s }
    outlierDetection: { consecutive5xxErrors: 5, interval: 10s, baseEjectionTime: 30s, maxEjectionPercent: 50 }
  subsets:
    - { name: v1, labels: { version: v1 } }
    - { name: v2, labels: { version: v2 } }
```

Sessão presa, no lugar de `simple`:

```yaml trecho
loadBalancer:
  consistentHash: { httpCookie: { name: sessao, ttl: 3600s } }
```

## Entrada

```yaml gateway.yaml
apiVersion: gateway.networking.k8s.io/v1
kind: Gateway
metadata: { name: rua }
spec:
  gatewayClassName: istio
  listeners:
    - name: https
      port: 443
      protocol: HTTPS
      hostname: loja.exemplo
      tls: { certificateRefs: [{ name: loja-tls }] }
      allowedRoutes: { namespaces: { from: Same } }
```

## Saída

```yaml serviceentry.yaml
apiVersion: networking.istio.io/v1
kind: ServiceEntry
metadata: { name: transportadora }
spec:
  hosts: [api.transportadora.exemplo]
  ports: [{ number: 443, name: tls, protocol: TLS }]
  location: MESH_EXTERNAL
  resolution: DNS
```

## Ensaios

```yaml trecho
fault:
  delay: { percentage: { value: 10 }, fixedDelay: 2s }
  abort: { percentage: { value: 5 }, httpStatus: 503 }
```

```ramos
A regra não teve efeito
Quem chama não tem proxy -> Sem proxy, ninguém lê a regra
Está no ambient, sem waypoint -> Crie um e use a etiqueta
Há VirtualService e HTTPRoute juntos -> Fique com um
A porta não tem nome http -> O proxy trata como TCP
```

> [!atencao] Copie, troque os nomes, analise
>
> Uma língua por serviço, DestinationRule para o destino e `istioctl analyze` antes de aplicar.
