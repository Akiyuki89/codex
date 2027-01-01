> [!definicao]
>
> No ambient, a cifra entre serviços é automática. **Conferir** é ter a prova: na configuração, no registro e nos números. E, por fim, exigir, para que nada sem cifra entre.

> [!analogia] Conferir o cinto
>
> O carro avisa que há cinto. Isso não quer dizer que ele está **afivelado**. Você olha, puxa e ouve o clique. E, se quiser garantia, liga a trava: o carro não anda sem ele.

```animacao
conferir-o-cinto-istio
```

## Prova 1: quem fala pelo túnel

```bash
istioctl ztunnel-config workloads | grep -E 'NAMESPACE|site|frete-v1'
```

```text saída
NAMESPACE          POD NAME                                          ADDRESS       NODE                      WAYPOINT PROTOCOL
default            frete-v1-58f9b5b999-7mrh7                         10.244.0.151  mesh-control-plane        None     HBONE
default            site-79977674f5-k69lz                             10.244.0.150  mesh-control-plane        None     HBONE
fora               frete-v1-58f9b5b999-b7swl                         10.244.0.155  mesh-control-plane        None     TCP
fora               site-79977674f5-6bqf4                             10.244.0.154  mesh-control-plane        None     TCP
```

**HBONE** é cifrado. **TCP** é gente fora do mesh: aqui, o namespace `fora`, que não tem a etiqueta.

## Prova 2: o registro com as identidades

```bash
kubectl logs -n istio-system daemonset/ztunnel | grep inbound | grep 'dst.workload="frete' | tail -2
```

```text saída
src.workload="site-79977674f5-k69lz"
src.namespace="default"
src.identity="spiffe://cluster.local/ns/default/sa/site"
dst.addr=10.244.0.151:15008

src.workload="site-79977674f5-6bqf4"
src.namespace="fora"
dst.addr=10.244.0.151:5678
```

Quem vem do mesh traz **src.identity** e chega na 15008. Quem vem de fora não tem identidade, e chega direto na porta do programa.

## Prova 3: o número

O ztunnel conta cada ligação com a etiqueta `connection_security_policy`:

```bash
POD=$(kubectl get pod -n istio-system -l app=ztunnel -o name | cut -d/ -f2)
kubectl get --raw /api/v1/namespaces/istio-system/pods/$POD:15020/proxy/metrics |
  grep '^istio_tcp_connections_opened_total' | grep 'destination_workload="frete' |
  grep 'reporter="destination"' |
  grep -oE 'source_workload_namespace="[^"]*"|connection_security_policy="[^"]*"|[0-9]+$' |
  paste - - -
```

```text saída
source_workload_namespace="default"	connection_security_policy="mutual_tls"	3
source_workload_namespace="fora"	connection_security_policy="unknown"	3
```

`mutual_tls` é cifrado; `unknown`, não. No Prometheus, um painel com os `unknown` mostra **quem ainda falta** trazer.

## Agora, exija

Por padrão, o frete **aceita** os dois. Para recusar o que vem sem cifra:

```yaml so-cifrado.yaml
apiVersion: security.istio.io/v1
kind: PeerAuthentication
metadata: { name: default, namespace: default }
spec:
  mtls: { mode: STRICT }
```

```bash
kubectl apply -f so-cifrado.yaml
kubectl exec deploy/site -- curl -s frete
kubectl exec -n fora deploy/site -- curl -sS frete.default
```

```text saída
frete v1
curl: (56) Recv failure: Connection reset by peer
command terminated with exit code 56
```

**A ordem segura**

```fluxo
Ver nos números quem ainda chega sem cifra
Trazer esses para o mesh, um a um
Esperar os unknown chegarem a zero
Só então pôr STRICT
```

> [!nao] Ligar STRICT porque a lista mostra HBONE
>
> HBONE na lista diz que **este** pod sabe receber pelo túnel. Não diz que todos os que o chamam usam. Quem responde isso é a métrica.

> [!atencao] Olhe, puxe, trave
>
> Lista, registro e métrica provam a cifra. Com os `unknown` em zero, `STRICT` tranca. Sem essa ordem, você corta alguém no meio do trabalho.
