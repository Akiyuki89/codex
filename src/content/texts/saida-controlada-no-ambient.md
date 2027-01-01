> [!definicao]
>
> No ambient, a saída para fora do cluster é controlada com um **ServiceEntry**, que dá nome ao serviço externo, e um **waypoint**, que recebe o que vai para ele, registra e aplica regras.

> [!analogia] O office-boy do andar
>
> Ninguém sai para o banco por conta própria. As contas ficam com o **office-boy**: ele sabe a quais bancos a empresa vai, quem pode mandar o quê, e volta com o recibo de cada ida. Quem entrega a conta nem precisa saber o caminho.

```animacao
office-boy-do-andar-istio
```

## O laboratório

A "internet" será um namespace sem mesh, com uma transportadora fictícia:

```yaml transportadora.yaml
apiVersion: networking.istio.io/v1
kind: ServiceEntry
metadata:
  name: transportadora
  labels: { istio.io/use-waypoint: saida } # passa pelo office-boy
spec:
  hosts: [api.transportadora.exemplo]
  ports: [{ number: 80, name: http, protocol: HTTP, targetPort: 8080 }]
  location: MESH_EXTERNAL
  resolution: STATIC # no caso real: DNS, sem a lista de endereços
  endpoints: [{ address: IP_DE_FORA }]
```

```bash
istioctl waypoint apply --name saida --wait
IP=$(kubectl get pod transportadora -n internet -o jsonpath='{.status.podIP}')
sed "s/IP_DE_FORA/$IP/" transportadora.yaml | kubectl apply -f -
```

```text saída
✅ waypoint default/saida is ready!
serviceentry.networking.istio.io/transportadora created
```

## Chame pelo nome

```bash
kubectl exec deploy/site -- curl -sI api.transportadora.exemplo/get | grep -iE '^(HTTP|server)'
```

```text saída
HTTP/1.1 200 OK
server: istio-envoy
```

O nome não existe em DNS nenhum: quem responde por ele é o próprio **ztunnel**. E `server: istio-envoy` prova que o pedido passou pelo waypoint de saída.

## Uma regra na saída

Só o site, e só para consultar:

```yaml quem-sai.yaml
apiVersion: security.istio.io/v1
kind: AuthorizationPolicy
metadata: { name: quem-usa-a-transportadora }
spec:
  targetRefs: [{ group: networking.istio.io, kind: ServiceEntry, name: transportadora }]
  action: ALLOW
  rules:
    - from: [{ source: { principals: [cluster.local/ns/default/sa/site] } }]
      to: [{ operation: { methods: [GET] } }]
```

```bash
kubectl apply -f quem-sai.yaml
for m in GET POST; do
  kubectl exec deploy/site -- curl -s -o /dev/null -w "$m %{http_code}\n" -X $m api.transportadora.exemplo/anything
done
```

```text saída
GET 200
POST 403
```

## O atalho

Quem souber o endereço ainda chega direto?

```bash
IP=$(kubectl get pod transportadora -n internet -o jsonpath='{.status.podIP}')
kubectl exec deploy/site -- curl -s -o /dev/null -w '%{http_code}\n' -X POST $IP:8080/anything
```

```text saída
200
```

Chega. O ztunnel deixa passar o que não conhece. Quem fecha a rua é a **NetworkPolicy**: os pods do namespace só saem para dentro do cluster, e apenas o waypoint sai para fora.

```yaml so-o-waypoint-sai.yaml
apiVersion: networking.k8s.io/v1
kind: NetworkPolicy
metadata: { name: so-o-waypoint-sai }
spec:
  podSelector:
    matchExpressions:
      - { key: gateway.networking.k8s.io/gateway-name, operator: DoesNotExist } # todos, menos ele
  policyTypes: [Egress]
  egress:
    - to: [{ podSelector: {} }] # dentro do namespace
    - to: [{ namespaceSelector: { matchLabels: { kubernetes.io/metadata.name: kube-system } } }] # DNS
    - to: [{ namespaceSelector: { matchLabels: { kubernetes.io/metadata.name: istio-system } } }]
```

```bash
kubectl apply -f so-o-waypoint-sai.yaml
IP=$(kubectl get pod transportadora -n internet -o jsonpath='{.status.podIP}')
kubectl exec deploy/site -- curl -s -m 4 -o /dev/null -w 'pelo atalho: %{http_code}\n' -X POST $IP:8080/anything
kubectl exec deploy/site -- curl -s -m 4 -o /dev/null -w 'pelo waypoint: %{http_code}\n' api.transportadora.exemplo/get
```

```text saída
pelo atalho: 000
command terminated with exit code 28
pelo waypoint: 200
```

> [!sim] E quando o serviço de fora é HTTPS?
>
> Se o programa já cifra, o waypoint só vê o nome do destino, e não o caminho nem o método. Para filtrar pedidos, o programa chama por HTTP e o waypoint cifra na saída. Veja [Originar TLS na saída](/conceitos/tls-na-saida-do-istio).

> [!nao] Achar que declarar os permitidos bloqueia os outros
>
> O ServiceEntry dá nome e regras a **um** destino. O resto da internet continua aberto até uma NetworkPolicy (ou o firewall) fechar.

> [!atencao] Tudo pelo office-boy
>
> ServiceEntry dá o nome, o waypoint filtra e registra, a NetworkPolicy fecha a rua. Teste também o atalho pelo endereço.
