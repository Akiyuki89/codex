> [!definicao]
>
> Ligar o `STRICT` no mesh inteiro de uma vez corta, no mesmo segundo, todo cliente esquecido sem proxy. O jeito seguro é **medir quem ainda chega aberto**, resolver um por um e trancar por partes.

> [!analogia] A troca da fechadura do prédio
>
> O síndico não troca a fechadura e vai dormir. Ele passa um mês **anotando quem ainda entra com a chave velha**: o entregador, a faxineira, a tia do 32. Entrega a chave nova para cada um. No dia em que a lista fica vazia, troca. E guarda a fechadura velha na gaveta.

```animacao
chave-velha-do-predio-istio
```

## Passo 1: a lista de quem chega aberto

O proxy de quem recebe conta cada pedido e anota como ele veio, no rótulo `connection_security_policy`:

```bash
kubectl exec deploy/pedidos -c istio-proxy -- \
  pilot-agent request GET stats/prometheus 2>/dev/null |
  grep '^istio_requests_total' |
  sed -E 's/.*source_principal="([^"]*)".*source_workload="([^"]*)".*security_policy="([^"]*)".* ([0-9]+)$/\4 pedidos  \3  \1/'
```

```text saída
6 pedidos  mutual_tls  spiffe://cluster.local/ns/default/sa/site
3 pedidos  none        unknown
```

Seis chamadas com `mutual_tls` e nome completo. Três com `none` e origem `unknown`: são elas que o modo estrito vai cortar.

Com o Prometheus, a pergunta cobre o mesh e o tempo que você quiser:

```text pergunta para o Prometheus
sum by (destination_workload, destination_workload_namespace) (
  increase(istio_requests_total{reporter="destination",
           connection_security_policy!="mutual_tls"}[7d])
) > 0
```

## Passo 2: descobrir quem é o "unknown"

Sem documento, o proxy não sabe o nome, só o endereço de rede. Compare com a lista de pods:

```bash
kubectl get pods -A -o json | jq -r '
  .items[] | select(.spec.hostNetwork != true)
  | select([.spec.containers[], .spec.initContainers[]?] | any(.name == "istio-proxy") | not)
  | .metadata.namespace + "/" + .metadata.name' | grep -v kube-system
```

```text pods sem sidecar
fora/frete-v1-58f9b5b999-8nhd7
fora/frete-v2-6fdfc68c8f-4wvk4
fora/pedidos-764566cbc-7qxjv
fora/site-79977674f5-dtrdk
```

Os suspeitos de sempre: pods criados **antes** da etiqueta de injeção, tarefas agendadas, coletores de métricas, um servidor fora do cluster e a sonda de um balanceador.

## Passo 3: um namespace de cada vez

**A ordem que não acorda ninguém**

```fluxo
Uma semana medindo, com a lista de chamadas abertas em zero
STRICT no namespace menos importante
Dois dias olhando erros
Os outros namespaces, um por um
Por fim, uma regra no istio-system para o mesh todo
```

```yaml estrito.yaml
apiVersion: security.istio.io/v1
kind: PeerAuthentication
metadata:
  name: default
  namespace: default
spec:
  mtls: { mode: STRICT }
```

```bash
kubectl apply -f estrito.yaml
```

```text quem ficou de fora, agora
command terminated with exit code 56
000
```

## Passo 4: a volta

Se algo cair, não apague a regra às pressas: troque o modo. É uma linha e vale em segundos.

```bash
kubectl patch peerauthentication default --type merge -p '{"spec":{"mtls":{"mode":"PERMISSIVE"}}}'
kubectl exec -n fora deploy/site -- curl -s -o /dev/null -w '%{http_code}\n' pedidos.default/get
```

```text saída
peerauthentication.security.istio.io/default patched
200
```

> [!nao] Medir por cinco minutos
>
> O relatório roda no domingo e o fechamento, no dia 30. Quem mede em uma terça à tarde não vê nenhum dos dois. Deixe a conta correndo por um ciclo completo do seu negócio.

> [!atencao] Medir, consertar, trancar
>
> A lista das chamadas abertas é o plano de trabalho. Quando ela ficar vazia por tempo suficiente, o STRICT não muda nada para ninguém, e era isso que você queria.
