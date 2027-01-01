> [!definicao]
>
> Diagnosticar o **ztunnel** é responder a três perguntas, nesta ordem: ele **conhece** os dois lados? Ele **viu** a ligação? O que ele **disse** quando falhou?

> [!analogia] Perguntar ao vigia certo
>
> Sumiu uma encomenda no terceiro andar. Não adianta interrogar o vigia do térreo. Vá ao vigia **daquele andar** e pergunte: "conhece esta pessoa? Ela passou por aqui? Por que não entrou?". O caderno dele costuma ter a resposta.

```animacao
vigia-do-andar-certo-istio
```

## 1. Ele conhece os dois lados?

```bash
istioctl ztunnel-config workloads | grep -E 'NAMESPACE|site|pedidos'
istioctl ztunnel-config services  | grep -E 'NAMESPACE|pedidos'
```

```text saída
NAMESPACE          POD NAME                                          ADDRESS       NODE                      WAYPOINT PROTOCOL
default            pedidos-764566cbc-qpmjh                           10.244.0.161  mesh-control-plane        None     HBONE
default            site-79977674f5-rzrp7                             10.244.0.158  mesh-control-plane        None     HBONE
fora               pedidos-764566cbc-dgj7t                           10.244.0.165  mesh-control-plane        None     TCP
fora               site-79977674f5-wv4hc                             10.244.0.162  mesh-control-plane        None     TCP

NAMESPACE    SERVICE NAME                SERVICE VIP   WAYPOINT ENDPOINTS
default      pedidos                     10.96.167.28  None     1/1
fora         pedidos                     10.96.137.61  None     1/1
```

| O que se vê | O que quer dizer |
| --- | --- |
| **HBONE** | No mesh, tudo certo |
| **TCP** | Fora do mesh: falta etiqueta, ou tem sidecar |
| ENDPOINTS `0/1` | O serviço existe, e nenhuma cópia está pronta |
| O pod não aparece | O istiod não o informou: olhe o istiod |

## 2. Ele viu a ligação?

Com várias máquinas, ache primeiro o ztunnel **da máquina do pod**:

```bash
NO=$(kubectl get pod -l app=pedidos -o jsonpath='{.items[0].spec.nodeName}')
Z=$(kubectl get pod -n istio-system -l app=ztunnel --field-selector spec.nodeName=$NO -o name)
kubectl exec deploy/site -- curl -s -o /dev/null pedidos/get
kubectl logs -n istio-system $Z --since=5s | grep pedidos |
  grep -oE '(src|dst).workload="[^"]*"|direction="[^"]*"' | paste - - -
```

```text saída
src.workload="site-79977674f5-rzrp7"	dst.workload="pedidos-764566cbc-qpmjh"	direction="inbound"
src.workload="site-79977674f5-rzrp7"	dst.workload="pedidos-764566cbc-qpmjh"	direction="outbound"
```

São duas linhas quando os dois lados estão na mesma máquina: a de quem recebe (`inbound`) e a de quem manda (`outbound`).

## 3. O que ele disse?

Vamos provocar três falhas e ler as três mensagens. Uma regra que recusa, um serviço sem cópia e uma porta em que ninguém escuta:

```yaml ninguem.yaml
apiVersion: security.istio.io/v1
kind: AuthorizationPolicy
metadata: { name: ninguem-no-frete }
spec:
  selector: { matchLabels: { app: frete } }
  action: ALLOW
  rules: [{ from: [{ source: { namespaces: [outro] } }] }]
```

```yaml porta-errada.yaml
apiVersion: v1
kind: Service
metadata: { name: porta-errada }
spec:
  selector: { app: site }
  ports: [{ port: 80, targetPort: 9999 }] # ninguém escuta aqui
```

```bash
for alvo in frete pedidos porta-errada; do
  kubectl exec deploy/site -- curl -s -m 5 $alvo
  kubectl logs -n istio-system daemonset/ztunnel --since=3s | grep -oE 'error="[^"]*"' | sort -u
done
```

```text saída
# frete
error="connection closed due to policy rejection: allow policies exist, but none allowed"
error="http status: 401 Unauthorized"
# pedidos
error="no healthy upstream: 10.96.167.28:80"
# porta-errada
error="connection failed: Connection refused (os error 111)"
error="http status: 503 Service Unavailable"
```

```ramos
O que a mensagem diz?
policy rejection, ou 401 -> A regra recusou: confira a conta de origem
no healthy upstream, ou no service -> Nenhuma cópia pronta
connection refused -> O programa não escuta nessa porta
connection timed out -> A rede bloqueia: veja a 15008
Nada, nem uma linha -> O pod não está no mesh, ou é outra máquina
```

## Quando a linha não basta

```bash
istioctl ztunnel-config log $Z --level debug
```

```text saída
ztunnel-h22qr.istio-system:
current log level is hickory_server::server=off,debug
```

O detalhe é enorme. Volte para `info` assim que achar o que procurava.

> [!nao] Reiniciar o ztunnel como primeira tentativa
>
> Ele atende todos os pods da máquina. Reiniciar corta todos eles, apaga o registro que explicaria o problema e, na maioria das vezes, a causa é uma regra ou uma etiqueta, que continuam lá.

> [!atencao] Conhece? Viu? O que disse?
>
> `ztunnel-config` mostra o que ele sabe, `kubectl logs` mostra o que viu, e o campo `error` diz o porquê. Sempre no ztunnel da máquina certa.
