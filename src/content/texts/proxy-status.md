> [!definicao]
>
> O **proxy-status** pergunta ao istiod: "quem está ligado em você, e cada um confirmou a última configuração?". É a primeira pergunta quando uma regra não faz efeito.

> [!analogia] A lista de chamada
>
> A professora lê os nomes. Quem responde **"presente"** ouviu. Quem está na sala e não responde talvez esteja dormindo. E quem **não está na lista** nunca vai receber recado nenhum: o problema é na secretaria, e não na aula.

```animacao
lista-de-chamada-istio
```

## A lista

```bash
istioctl proxy-status
```

```text saída
NAME  CLUSTER  ISTIOD  VERSION  SUBSCRIBED TYPES
frete-v1-58f9b5b999-24s6j.default  Kubernetes  istiod-8bfdb8bb5-hhrtp  1.32.2  5 (CDS,LDS,EDS,RDS,WDS)
frete-v2-6fdfc68c8f-j6qw8.default  Kubernetes  istiod-8bfdb8bb5-hhrtp  1.32.2  5 (CDS,LDS,EDS,RDS,WDS)
pedidos-764566cbc-n4nfc.default  Kubernetes  istiod-8bfdb8bb5-hhrtp  1.32.2  5 (CDS,LDS,EDS,RDS,WDS)
site-79977674f5-klpcl.default  Kubernetes  istiod-8bfdb8bb5-hhrtp  1.32.2  5 (CDS,LDS,EDS,RDS,WDS)
ztunnel-tc6jl.istio-system  Kubernetes  istiod-8bfdb8bb5-hhrtp  1.32.2  2 (WADS,WDS)
```

Cada linha é um proxy: os sidecars da loja e o ztunnel da máquina. A última coluna conta quantos **tipos** de configuração ele assina. Os tipos têm siglas, do capítulo de [xDS](/conceitos/xds):

| Sigla | O que é |
| --- | --- |
| LDS | Portas que o proxy escuta |
| RDS | Rotas |
| CDS | Destinos conhecidos |
| EDS | Endereços das cópias |
| ECDS | Extensões, como Wasm |

## Quem confirmou?

A tabela atual não traz mais o estado de cada tipo. Ele está no JSON e no modo detalhado:

```bash
istioctl proxy-status -o json | jq '.[0] | {proxy, tipos: [.. | objects | select(has("status")) | .status] | unique}'
```

```text saída
{"versionInfo":"2026-12-31T23:10:34Z/483","resources":[{"@type":"type.googleapis.com/envoy.service.s
tatus.v3.ClientConfig","node":{"id":"frete-v1-58f9b5b999-24s6j.default","metadata":{"CLUSTER_ID":"Ku
bernetes","ISTIO_VERSION":"1.32.2","NAMESPACE":"default"}},"genericXdsConfigs":[{"typeUrl":"type.goo
gleapis.com/envoy.config.cluster.v3.Cluster","lastUpdated":"2026-12-31T23:10:33.034554999Z","configS
tatus":"SYNCED"},{"typeUrl":"type.googleapis.com/envoy.config.endpoint.v3.ClusterLoadAssignment","la
stUpdated":"2026-12-31T23:10:34.035922657Z","configStatus":"SYNCED"},{"typeUrl":"type.googleapis.com
/envoy.config.listener.v3.Listener","lastUpdated":"2026-12-31T23:10:33.056615719Z","configStatus":"S
YNCED"},{"typeUrl":"type.googleapis.com/envoy.config.route.v3.RouteConfiguration","lastUpdated":"202
6-12-31T23:10:33.070745019Z","configStatus":"SYNCED"},{"typeUrl":"type.googleapis.com/istio.workload
```

```ramos
O que significa cada estado?
SYNCED -> o istiod mandou e o proxy confirmou
NOT SENT -> o istiod não tinha nada desse tipo para mandar; é normal
STALE -> mandou e não houve confirmação: rede ruim, ou proxy travado
ERROR -> o proxy RECUSOU: a regra gerou algo que o Envoy não aceita
```

`ERROR` pede atenção na hora. O proxy continua com a configuração **antiga**, e nada avisa quem aplicou a regra.

## Comparar um proxy

Com o nome do pod, a ferramenta busca os dois lados e mostra a diferença:

```bash
istioctl proxy-status deploy/site
```

```text saída
Clusters Match
Listeners Match
Routes Match (RDS last loaded at Thu, 31 Dec 2026 20:10:33 -03)
```

`Match` nos três quer dizer que o proxy tem **exatamente** o que o istiod acha que ele deveria ter. Se ainda assim o tráfego está errado, a regra está escrita diferente do que você pensa. É hora do [proxy-config](/conceitos/proxy-config).

## Quando o pod não aparece

Vamos provocar: um pod criado sem proxy.

```bash
kubectl run solto --image=curlimages/curl:8.16.0 --labels=sidecar.istio.io/inject=false -- sleep infinity
istioctl proxy-status | grep -c solto
```

```text saída
0
```

Zero linhas. Para o istiod ele não existe, e nenhuma regra vai valer na **saída** dele.

**A regra não funciona. Por onde começo?**

```fluxo
O pod está na lista? Não: o assunto é injeção
Está, com STALE ou ERROR? Olhe o log do istio-proxy
Está tudo SYNCED? A regra chegou: confira o conteúdo com proxy-config
```

> [!nao] Reiniciar tudo porque alguém está NOT SENT
>
> `NOT SENT` em ECDS ou RDS é comum: aquele proxy não tem extensões ou rotas. Só `STALE` por mais de um minuto e `ERROR` merecem ação.

> [!atencao] Chamada antes da aula
>
> Primeiro veja se o proxy está na lista, depois se confirmou. Tudo em dia e o tráfego errado? O recado foi entregue; o texto dele é que está errado.
