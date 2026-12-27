> [!definicao]
>
> A [**Gateway API**](/conceitos/gateway-api) é o padrão do Kubernetes para receber tráfego de fora. No GKE, um objeto **Gateway** vira um [Application Load Balancer](/conceitos/application-load-balancer-do-gcp) de verdade, com IP, certificado e proteção.

> [!analogia] A portaria e os ramais
>
> O **síndico** instala a portaria do prédio: o Gateway. Cada **morador** só cadastra o próprio apartamento: o HTTPRoute. Ninguém precisa pedir ao síndico para trocar o nome no interfone, e ninguém mexe na portaria.

```animacao
portaria-e-interfone
```

## Escolher a classe

| Classe | Balanceador |
| --- | --- |
| `gke-l7-global-external-managed` | Externo, **global**, com CDN e Cloud Armor |
| `gke-l7-regional-external-managed` | Externo, em uma região |
| `gke-l7-rilb` | **Interno**, só para a sua rede |
| As que terminam em `-mc` | O mesmo, para vários clusters |

As classes regionais e a interna precisam de uma **sub-rede só de proxies** na região.

## A portaria

```yaml gateway.yaml
apiVersion: gateway.networking.k8s.io/v1
kind: Gateway
metadata:
  name: loja
  namespace: infra
  annotations:
    # o certificado mora no Certificate Manager
    networking.gke.io/certmap: loja
spec:
  gatewayClassName: gke-l7-global-external-managed
  addresses:
    - type: NamedAddress
      value: loja-ip
  listeners:
    - name: https
      protocol: HTTPS
      port: 443
      allowedRoutes:
        namespaces:
          from: Selector
          selector:
            matchLabels:
              acesso-externo: "sim"
```

## A rota do time

```yaml rota.yaml
apiVersion: gateway.networking.k8s.io/v1
kind: HTTPRoute
metadata:
  name: api
  namespace: loja
spec:
  parentRefs:
    - name: loja
      namespace: infra
  hostnames: ["loja.example"]
  rules:
    - matches:
        - path: { type: PathPrefix, value: /api }
      # 90% na versão atual, 10% na nova
      backendRefs:
        - { name: api, port: 80, weight: 90 }
        - { name: api-v2, port: 80, weight: 10 }
```

## A verificação de saúde

O balanceador **não** lê o `readinessProbe` do Pod: ele tem a verificação própria, que por padrão pede `/`. Se a sua API responde 404 na raiz, tudo parece doente.

```yaml saude.yaml
apiVersion: networking.gke.io/v1
kind: HealthCheckPolicy
metadata:
  name: api
  namespace: loja
spec:
  default:
    config:
      type: HTTP
      httpHealthCheck:
        port: 8080
        requestPath: /saude
  targetRef:
    group: ""
    kind: Service
    name: api
```

Do mesmo jeito, uma **GCPBackendPolicy** liga o [Cloud Armor](/conceitos/cloud-armor), o tempo limite e os logs.

> [!atencao] "no healthy upstream" ou erro 502
>
> Confira nesta ordem: o caminho da verificação responde **200**? A porta é a do **contêiner**? O namespace tem o rótulo `acesso-externo: "sim"`? `kubectl describe gateway loja -n infra` costuma dizer qual dos três.

> [!atencao] Demora de verdade
>
> Criar um balanceador global leva alguns minutos, e o primeiro 404 ou 502 é normal nesse tempo. Espere dez minutos antes de mexer.

> [!dominio]
>
> E o **Ingress**? Continua funcionando no GKE, e recursos novos chegam pela Gateway API. Os dois podem conviver: crie o Gateway com outro IP, teste, e mude o DNS quando estiver confiante.
