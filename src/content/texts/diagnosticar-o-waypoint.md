> [!definicao]
>
> Quando uma regra de HTTP não faz efeito no ambient, a causa está em um de quatro elos: o pedido **não passa** pelo waypoint, a regra **não foi aceita**, o proxy **não a recebeu**, ou ela **não diz** o que você pensa.

> [!analogia] A lâmpada que não acende
>
> Antes de trocar a fiação, siga a corrente: está na **tomada**? O **disjuntor** está ligado? O **interruptor** é o desta sala? A **lâmpada** presta? Quem começa pela lâmpada compra três à toa.

```animacao
seguir-a-corrente-istio
```

## Elo 1: o pedido passa por ele?

Há um waypoint criado, e uma rota que manda tudo do frete para a v2. Só que a resposta teima em variar:

```yaml rota-frete.yaml
apiVersion: v1
kind: Service
metadata: { name: frete-v2 }
spec:
  selector: { app: frete, version: v2 }
  ports: [{ name: http, port: 80, targetPort: 5678 }]
---
apiVersion: gateway.networking.k8s.io/v1
kind: HTTPRoute
metadata: { name: frete }
spec:
  parentRefs: [{ group: "", kind: Service, name: frete, port: 80 }]
  rules: [{ backendRefs: [{ name: frete-v2, port: 80 }] }]
```

```bash
kubectl exec deploy/site -- sh -c 'for i in $(seq 8); do curl -s frete; done' | sort | uniq -c
istioctl ztunnel-config services | grep -E 'NAMESPACE|frete '
```

```text saída
      6 frete v1
      2 frete v2

NAMESPACE    SERVICE NAME                SERVICE VIP   WAYPOINT ENDPOINTS
default      frete                       10.96.33.140  None     2/2
```

**WAYPOINT: None.** O pedido vai direto. Faltou a etiqueta:

```bash
kubectl label namespace default istio.io/use-waypoint=waypoint
kubectl exec deploy/site -- sh -c 'for i in $(seq 8); do curl -s frete; done' | sort | uniq -c
```

```text saída
namespace/default labeled
      8 frete v2
```

O próprio serviço conta se está ligado a um waypoint:

```bash
kubectl get service frete -o json | jq -r '.status.conditions[] | [.type, .status, .message] | @tsv'
```

```text saída
istio.io/WaypointBound	True	Successfully attached to waypoint default/waypoint
```

## Elo 2: a regra foi aceita?

```bash
kubectl get httproute frete -o json |
  jq -r '.status.parents[] | .controllerName as $c | .conditions[] | [$c, .type, .status, .message] | @tsv'
```

```text saída
istio.io/gateway-controller	Accepted	True	Route was valid
istio.io/gateway-controller	ResolvedRefs	True	All references resolved
istio.io/gateway-controller	ResolvedWaypoints	True	All waypoints resolved
```

`Accepted: True` diz que ela foi entendida. `ResolvedRefs: False` diz que ela aponta para um serviço que não existe. E `istioctl analyze` procura outros enganos.

## Elo 3: o proxy recebeu?

```bash
istioctl proxy-status | grep -E 'NAME|waypoint'
istioctl proxy-config clusters deploy/waypoint | grep -E 'SERVICE|frete' | cut -c1-110
```

```text saída
NAME                                 CLUSTER        ISTIOD                      VERSION     SUBSCRIBED TYPES
waypoint-dfdb77c4c-c8rdp.default     Kubernetes     istiod-7dbb79dcbc-mnjp6     1.32.2      4 (CDS,LDS,EDS,WDS)

SERVICE FQDN                             PORT     SUBSET     DIRECTION       TYPE             DESTINATION RULE
frete-v2.default.svc.cluster.local       80       http       inbound-vip     EDS              
frete.default.svc.cluster.local          80       http       inbound-vip     EDS              
```

O waypoint é um Envoy, então toda a família [proxy-config](/conceitos/proxy-config) funciona nele.

## Elo 4: o que ele viu?

```yaml registro.yaml
apiVersion: telemetry.istio.io/v1
kind: Telemetry
metadata: { name: registro-do-waypoint }
spec:
  targetRefs: [{ group: gateway.networking.k8s.io, kind: Gateway, name: waypoint }]
  accessLogging: [{ providers: [{ name: envoy }] }]
```

```bash
kubectl apply -f registro.yaml
kubectl exec deploy/site -- curl -s frete/teste
kubectl exec deploy/site -- curl -s pedidos/status/503
kubectl logs deploy/waypoint --tail=2 | cut -c1-120
```

```text saída
[2026-12-31T16:47:02.219Z] "GET /teste HTTP/1.1" 200 - via_upstream - "-" 0 9 1 1 "-" "curl/8.16.0" "93845c0a-a472-494e-
[2026-12-31T16:47:02.345Z] "GET /status/503 HTTP/1.1" 503 - via_upstream - "-" 0 0 3 3 "-" "curl/8.16.0" "4b678e17-4d26-
```

Se o pedido aparece ali, ele passou por esse waypoint, e o resto é conferir a regra. Se não aparece, volte ao elo 1.

```ramos
Nem no registro ele aparece
Chamou o endereço do pod -> O waypoint só cuida de serviços: use o nome
Quem chama tem sidecar -> Sidecar não passa pelo waypoint do destino
Veio do gateway de entrada -> Ponha istio.io/ingress-use-waypoint=true no serviço
```

> [!nao] Mudar a regra dez vezes antes de olhar o elo 1
>
> É o mais comum dos quatro, e o que se confere mais rápido: a coluna WAYPOINT de `istioctl ztunnel-config services`. Olhe primeiro.

> [!atencao] Siga a corrente
>
> Passa? Foi aceita? Chegou? O que ele viu? Nessa ordem, um comando para cada, e a lâmpada quase nunca é a culpada.
