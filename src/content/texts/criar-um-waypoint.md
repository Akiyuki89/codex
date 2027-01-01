> [!definicao]
>
> Criar um waypoint são dois passos: **criar** o proxy, com `istioctl waypoint apply`, e **usar**, com a etiqueta `istio.io/use-waypoint` em quem deve passar por ele.

> [!analogia] Contratar a recepcionista
>
> Ela chega, senta e fica esperando. Só passa a atender quando o prédio avisa: "visitas do quinto andar, **falem com a recepção**". Contratar sem avisar é pagar alguém para olhar a parede.

```animacao
contratar-a-recepcionista-istio
```

## Antes

Sem waypoint, a resposta não tem marca de proxy nenhum:

```bash
kubectl exec deploy/site -- curl -sI pedidos/get | grep -iE '^(HTTP|server|x-envoy)'
```

```text saída
HTTP/1.1 200 OK
```

## Crie e use

```bash
istioctl waypoint apply --enroll-namespace --wait
```

```text saída
✅ waypoint default/waypoint applied
✅ waypoint default/waypoint is ready!
✅ namespace default labeled with "istio.io/use-waypoint: waypoint"
```

O `--enroll-namespace` faz os dois passos de uma vez: cria e etiqueta o namespace. Quem prefere arquivo no Git escreve o equivalente:

```yaml trecho
apiVersion: gateway.networking.k8s.io/v1
kind: Gateway
metadata:
  name: waypoint
  labels: { istio.io/waypoint-for: service }
spec:
  gatewayClassName: istio-waypoint
  listeners: [{ name: mesh, port: 15008, protocol: HBONE }]
```

```bash trecho
kubectl label namespace default istio.io/use-waypoint=waypoint
```

## Depois

```bash
kubectl exec deploy/site -- curl -sI pedidos/get | grep -iE '^(HTTP|server|x-envoy)'
kubectl get pods -l gateway.networking.k8s.io/gateway-name=waypoint
istioctl ztunnel-config services | grep -E 'NAMESPACE|frete|pedidos'
```

```text saída
HTTP/1.1 200 OK
x-envoy-upstream-service-time: 1
server: istio-envoy
x-envoy-decorator-operation: pedidos.default.svc.cluster.local:80/*

NAME                       READY   STATUS    RESTARTS   AGE
waypoint-dfdb77c4c-r2dgq   1/1     Running   0          4s

NAMESPACE    SERVICE NAME                SERVICE VIP   WAYPOINT ENDPOINTS
default      frete                       10.96.252.95  waypoint 2/2
default      pedidos                     10.96.225.227 waypoint 1/1
```

A linha **`server: istio-envoy`** é a assinatura: alguém leu o HTTP. E a coluna WAYPOINT mostra por onde cada serviço passa.

## Quem passa por ele

| Etiqueta em | Alcance |
| --- | --- |
| Namespace | Todos os serviços dele |
| Service | Só aquele, mesmo que o namespace use outro |
| Pod | Chamadas direto ao endereço do pod |

A última linha só vale se o waypoint cuidar de pods: `istioctl waypoint apply --for all`. O padrão, `service`, cobre quase todo mundo.

```ramos
Um serviço deve ficar de fora?
Sim -> Etiquete o Service com istio.io/use-waypoint=none
Não -> Nada a fazer: vale a do namespace
```

## Aguentar mais

É um Deployment, então cresce como qualquer outro:

```bash
kubectl scale deployment waypoint --replicas=2
```

```text saída
deployment.apps/waypoint scaled
```

Em produção, use pelo menos duas cópias e um [HPA](/conceitos/hpa). Veja o que acontece com zero:

```bash
kubectl scale deployment waypoint --replicas=0
kubectl exec deploy/site -- curl -s -m 5 -o /dev/null -w '%{http_code}\n' pedidos/get
```

```text saída
deployment.apps/waypoint scaled
000
command terminated with exit code 56
```

Os serviços que passam por ele param de responder, em vez de atender sem as regras. Mas, se o waypoint for **apagado**, o ztunnel entrega direto, sem regra nenhuma. A [tranca da camada 7](/conceitos/regras-de-camada-7-no-ambient) resolve esse caso.

> [!nao] Usar o endereço do pod no teste
>
> Uma chamada para `10.244.0.15:8080` não passa pelo waypoint de serviços, e a regra parece não funcionar. Teste pelo **nome** do Service.

> [!atencao] Contrate e avise
>
> `istioctl waypoint apply --enroll-namespace` cria e põe em uso. Procure `server: istio-envoy` na resposta e tenha duas cópias em produção.
