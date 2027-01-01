> [!definicao]
>
> Um pod do mesh fica pronto quando **o programa e o proxy** respondem às sondas. Um dos dois travou. As causas são diferentes, então a primeira pergunta é: **qual deles?**

> [!analogia] O casal que vai à festa
>
> O carro está ligado e eles não saem. Perguntar "por que vocês não saem?" para a casa inteira não adianta. **Quem** ainda não desceu? Se é um, falta a chave. Se é o outro, falta o sapato. E às vezes um desceu cedo demais e está na chuva, **esperando o portão abrir**.

```animacao
casal-que-vai-a-festa-istio
```

## Qual dos dois?

Provocamos o primeiro caso: um proxy que procura o istiod no endereço errado.

```bash
kubectl patch deployment pedidos -p '{"spec":{"template":{"metadata":{"annotations":{
  "proxy.istio.io/config": "discoveryAddress: istiod-antigo.istio-system.svc:15012"}}}}}'
```

```bash
kubectl get pods -l app=pedidos
```

```text o velho continua atendendo, o novo não sobe
NAME                      READY  STATUS    RESTARTS
pedidos-764566cbc-kvn4k   2/2    Running   0
pedidos-8444b5f6f5-59qhq  0/2    Init:1/2  0
```

```bash
POD=$(kubectl get pod -l app=pedidos --sort-by=.metadata.creationTimestamp -o name | tail -1)
kubectl get $POD -o json | jq -r '
  (.status.initContainerStatuses + .status.containerStatuses)[]
  | "\(.name)  pronto=\(.ready)  \(.state | keys[0])  \(.state[].reason // "")"'
kubectl logs $POD -c istio-proxy | grep -E 'warn|error' | tail -2
```

```text saída
istio-validation  pronto=true  terminated  Completed
istio-proxy  pronto=false  running  
pedidos  pronto=false  waiting  PodInitializing

hora	info	Envoy command: [-c etc/istio/proxy/envoy-rev.json --drain-time-s 45 --drain-strategy 
immediate --local-address-ip-version v4 --file-flush-interval-msec 1000 --disable-hot-restart 
--allow-unknown-stati
hora	warning	envoy config 
external/envoy+/source/extensions/config_subscription/grpc/grpc_subscription_impl.cc:152	gRPC config: 
initial fetch timed out for type.googleapis.com/istio.workload.Workload	thread=17
```

O `istio-proxy` não está pronto, e o `pedidos` nem começou: ele **espera**. E o log diz o nome que não existe.

## Quando é o proxy

| No log do istio-proxy | Causa |
| --- | --- |
| `no such host` | Endereço do istiod errado, ou DNS do cluster fora |
| `connection refused` ou `i/o timeout` na 15012 | istiod fora, ou uma NetworkPolicy no caminho |
| `failed to authenticate` ou `x509` | Relógio da máquina errado, ou raiz trocada |
| `istio-validation` em erro | O agente CNI não desviou o tráfego |
| Morto por `OOMKilled` | Pouca memória para a quantidade de serviços |

## Quando é o programa

O caso mais comum no mesh é o programa que só escuta em `127.0.0.1`. Outro é a sonda. O Istio **reescreve** as sondas HTTP para passarem pelo agente:

```bash
kubectl get pod -l app=pedidos -o json |
  jq '.items[0].spec.containers[0].readinessProbe.httpGet'
```

```text se o Deployment tinha uma sonda, ela aparece assim no pod
{"path":"/app-health/comsonda/readyz","port":15020,"scheme":"HTTP"}
```

A sonda pedia `/status/200` na 8080 e virou `/app-health/.../readyz` na 15020. O agente faz a pergunta original por dentro. Assim ela funciona com mTLS estrito, e o `kubectl describe` mostra um endereço que você não escreveu.

## O programa que saiu antes do portão abrir

Sintoma: `connection refused` na primeira linha do programa, ao procurar o banco, e depois de dois reinícios tudo funciona.

```ramos
Como está o seu cluster?
Kubernetes 1.33 ou mais novo -> sidecar nativo: o proxy sobe ANTES do programa, sozinho
Mais antigo -> holdApplicationUntilProxyStarts: true no ProxyConfig
Em qualquer um -> o programa deveria tentar de novo; a rede falha em outros dias também
```

```bash
kubectl get pod -l app=site -o jsonpath='{.items[0].spec.initContainers[*].name}{"\n"}'
```

```text aqui o proxy é um init container que não termina: sidecar nativo
istio-validation istio-proxy
```

**Um pod parado, em ordem**

```fluxo
kubectl get pod -o json: qual contêiner não está pronto?
É o istio-proxy: log dele, procurando 15012
É o programa: log dele, e a sonda no describe
É o init istio-validation: agente CNI daquela máquina
Só acontece em UMA máquina: compare com as outras
```

> [!nao] Aumentar o prazo da sonda até passar
>
> Uma sonda que esperava dez segundos passa a esperar cinco minutos, e o defeito continua lá, agora atrasando cada deploy. Ache quem não desceu.

> [!atencao] Quem não desceu?
>
> Separe programa e proxy. No proxy, procure a 15012 no log. No programa, a porta e a sonda. Se ele nasce antes da rede, o sidecar nativo resolve.
