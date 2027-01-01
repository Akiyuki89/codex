> [!definicao]
>
> Tudo o que se digita no modo **ambient**, conferido no Istio 1.32.2.

## Ligar e desligar

```bash
istioctl install --set profile=ambient -y

kubectl label namespace loja istio.io/dataplane-mode=ambient     # entra
kubectl label namespace loja istio.io/dataplane-mode-            # sai
kubectl label pod x istio.io/dataplane-mode=none                 # exceção
```

## Waypoint

```bash
istioctl waypoint apply -n loja --enroll-namespace --wait        # cria e usa
istioctl waypoint generate -n loja                               # só mostra o YAML
istioctl waypoint list -A
istioctl waypoint status -n loja
istioctl waypoint delete waypoint -n loja
```

## As etiquetas

| Etiqueta | Onde | Faz |
| --- | --- | --- |
| `istio.io/dataplane-mode` | Namespace, pod | `ambient` entra, `none` sai |
| `istio.io/use-waypoint` | Namespace, Service, pod | Nome do waypoint, ou `none` |
| `istio.io/use-waypoint-namespace` | Idem | Se ele mora em outro namespace |
| `istio.io/waypoint-for` | Gateway do waypoint | `service`, `workload`, `all`, `none` |
| `istio.io/ingress-use-waypoint` | Namespace, Service | `true`: o tráfego do gateway também passa |
| `istio.io/use-waypoint-canary` | Namespace, Service | O [candidato](/conceitos/trocar-de-waypoint-aos-poucos) (Alpha) |

## Onde cada regra vale

| Recurso | ztunnel | Waypoint |
| --- | --- | --- |
| AuthorizationPolicy com `selector` | Sim, só camada 4 | — |
| AuthorizationPolicy com `targetRefs` | — | Sim |
| PeerAuthentication | Sim | — |
| RequestAuthentication | — | Com `targetRefs` |
| HTTPRoute | — | Com `parentRefs` no Service |
| DestinationRule | — | Sim |
| Telemetry | — | Com `targetRefs` |
| VirtualService | — | Alpha: prefira HTTPRoute |
| EnvoyFilter | — | Não funciona |

## A tranca

Para obrigar todos a passar pelo waypoint:

```yaml tranca.yaml
apiVersion: security.istio.io/v1
kind: AuthorizationPolicy
metadata: { name: so-pelo-waypoint }
spec:
  selector: { matchLabels: { app: pedidos } }
  rules: [{ from: [{ source: { principals: [cluster.local/ns/loja/sa/waypoint] } }] }]
```

## Olhar por dentro

```bash
istioctl ztunnel-config workloads        # quem fala HBONE
istioctl ztunnel-config services         # que waypoint cada serviço usa
istioctl ztunnel-config policies         # regras que chegaram
istioctl ztunnel-config certificates     # identidades desta máquina
istioctl ztunnel-config connections      # ligações abertas
kubectl logs -n istio-system daemonset/ztunnel | grep error
istioctl proxy-config all deploy/waypoint -n loja
```

```bash
istioctl waypoint status
istioctl waypoint list -A
```

```text saída
NAME         STATUS     TYPE           REASON         MESSAGE
waypoint     True       Programmed     Programmed     Resource programmed, assigned to service(s) waypoint.default.svc.cluster.local:15008

NAMESPACE     NAME         REVISION     TRAFFIC TYPE     PROGRAMMED
default       waypoint     default      none             True
```

## Portas e endereços

| Número | O que é |
| --- | --- |
| **15008** | O túnel. Libere na entrada e na saída |
| 15001 e 15006 | Saída e chegada sem túnel, dentro do pod |
| 15020 | Métricas do ztunnel e dos waypoints |
| 15021 | Saúde |
| `169.254.7.127` | De onde vêm as sondas do Kubernetes |

```ramos
Não funcionou
A lista mostra TCP -> Falta a etiqueta, ou o pod tem sidecar
Ligação cortada, sem código -> Regra de camada 4, ou porta 15008 bloqueada
403 com RBAC -> Regra de camada 7, no waypoint
A rota é ignorada -> Coluna WAYPOINT vazia: falta use-waypoint
```

> [!atencao] Duas etiquetas e uma porta
>
> `dataplane-mode` liga, `use-waypoint` acrescenta a camada 7, e a 15008 precisa passar. `selector` é portaria, `targetRefs` é recepção.
