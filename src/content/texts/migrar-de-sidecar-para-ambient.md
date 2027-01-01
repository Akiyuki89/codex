> [!definicao]
>
> Migrar é tirar os sidecars de um namespace e deixar o **ztunnel** (e um waypoint, se precisar) no lugar. Faz-se **um namespace por vez**, porque os dois modos se falam.

> [!analogia] Trocar de operadora com portabilidade
>
> A linha nova já está ativa antes de a antiga ser desligada, e por alguns minutos as duas convivem. Quem só liga não percebe. Quem tem **serviços extras** (bloqueio de números, desvio) precisa recadastrá-los na nova, e há um momento em que nenhum dos dois os tem.

```animacao
portabilidade-da-linha-istio
```

## Antes: há algo que impede?

```ramos
Você usa alguma destas?
Máquinas virtuais no mesh -> Não migra ainda
SPIRE para os certificados -> Não migra ainda
PeerAuthentication com DISABLE -> Ajuste antes: o ambient ignora
Vários clusters com istiod remoto -> Não migra ainda
EnvoyFilter -> Não vale no waypoint: procure outro jeito
Nenhuma -> Siga
```

E procure as regras que falam de HTTP, porque elas darão trabalho:

```yaml regras-antigas.yaml
apiVersion: security.istio.io/v1
kind: AuthorizationPolicy
metadata: { name: frete-so-do-site } # camada 4: não muda
spec:
  selector: { matchLabels: { app: frete } }
  rules: [{ from: [{ source: { principals: [cluster.local/ns/default/sa/site] } }] }]
---
apiVersion: security.istio.io/v1
kind: AuthorizationPolicy
metadata: { name: pedidos-so-leitura } # camada 7: precisa de tradução
spec:
  selector: { matchLabels: { app: pedidos } }
  rules: [{ to: [{ operation: { methods: [GET] } }] }]
```

```bash
kubectl get authorizationpolicy -A -o json | jq -r '
  .items[] | select(.spec | tostring | test("methods|paths|hosts|request\\.")) | .metadata.name'
```

```text saída
pedidos-so-leitura
```

## Passo a passo

**1. As peças do ambient**, sem mexer em ninguém: `istioctl install --set profile=ambient`. Os sidecars seguem como estão.

**2. O waypoint e a regra traduzida**, com `targetRefs` no lugar de `selector`:

```yaml pedidos-novo.yaml
apiVersion: security.istio.io/v1
kind: AuthorizationPolicy
metadata: { name: pedidos-so-leitura-waypoint }
spec:
  targetRefs: [{ kind: Service, group: "", name: pedidos }]
  rules: [{ to: [{ operation: { methods: [GET] } }] }]
```

```bash
istioctl waypoint apply --enroll-namespace --wait
kubectl apply -f pedidos-novo.yaml
```

```text saída
✅ waypoint default/waypoint is ready!
✅ namespace default labeled with "istio.io/use-waypoint: waypoint"
authorizationpolicy.security.istio.io/pedidos-so-leitura-waypoint created
```

**3. Ligue o ambient, tire a injeção e só então recrie os pods**, com alguém chamando o tempo todo:

```bash
kubectl exec deploy/site -c site -- sh -c 'for i in $(seq 200); do
  curl -s -o /dev/null -m 3 -w "%{http_code}\n" frete; sleep 0.1; done' > durante.txt &

kubectl label namespace default istio.io/dataplane-mode=ambient istio-injection-
kubectl rollout restart deployment frete-v1 frete-v2 pedidos
kubectl rollout status deployment pedidos | tail -1
wait
sort durante.txt | uniq -c
kubectl rollout restart deployment site
```

```text saída
namespace/default labeled
deployment.apps/frete-v1 restarted
deployment.apps/frete-v2 restarted
deployment.apps/pedidos restarted
deployment "pedidos" successfully rolled out
    199 200
      1 503
deployment.apps/site restarted
deployment "site" successfully rolled out
```

Se aparecer uma ou outra falha na lista, ela é do instante em que um pod velho sai e o novo assume.

**4. Apague a regra velha de camada 7.** No ztunnel, ela negaria tudo:

```bash
kubectl delete authorizationpolicy pedidos-so-leitura
```

```text saída
authorizationpolicy.security.istio.io "pedidos-so-leitura" deleted from default namespace
```

## Confira

```bash
kubectl get pods
kubectl exec deploy/site -- curl -s -o /dev/null -w 'GET %{http_code}\n' pedidos/get
kubectl exec deploy/site -- curl -s -o /dev/null -w 'POST %{http_code}\n' -X POST pedidos/post
```

```text saída
NAME                        READY   STATUS    RESTARTS   AGE
frete-v1-58b554547b-j6hwh   1/1     Running   0          28s
frete-v2-85db4f864-rlkhd    1/1     Running   0          28s
pedidos-69679b7bb4-8z5bd    1/1     Running   0          28s
site-b7fd4bd7b-h8k2s        1/1     Running   0          8s
waypoint-dfdb77c4c-z9849    1/1     Running   0          31s
GET 200
POST 403
```

**1/1** em todos: os sidecars se foram, e a regra de método continua valendo, agora no waypoint.

E o frete, com o waypoint no caminho? A regra antiga dele aceita só a conta do **site**, e quem bate à porta agora é o waypoint:

```bash
kubectl exec deploy/site -- curl -s -m 4 -o /dev/null -w '%{http_code}\n' frete
```

```text saída
503
```

Por isso regras de camada 4 presas a pods que passam a ter waypoint também mudam para `targetRefs`. Se o namespace não tiver waypoint, elas ficam como estão.

> [!sim] O intervalo sem regra
>
> Enquanto quem chama ainda tem sidecar, o pedido vai **direto** ao pod, sem passar pelo waypoint, e a regra de HTTP não é aplicada. A documentação do Istio é clara: com regras de camada 7, ainda não há migração sem intervalo. Marque uma janela de manutenção.

## A volta

Tire `istio.io/dataplane-mode` e `istio.io/use-waypoint`, devolva `istio-injection=enabled`, recrie os pods e reaplique as regras antigas. Guarde-as em um arquivo **antes** de começar.

> [!nao] Recriar os pods antes de ligar o ambient
>
> Sem sidecar e sem a etiqueta, eles nascem **fora** do mesh: sem cifra e, com STRICT nos outros, sem conversa. A etiqueta do ambient vem sempre antes da recriação.

> [!atencao] Um namespace por vez, na ordem
>
> Peças, waypoint, etiqueta, recriar, apagar a regra velha, conferir. Sem regras de HTTP, é rápido e tranquilo. Com elas, marque uma janela.
