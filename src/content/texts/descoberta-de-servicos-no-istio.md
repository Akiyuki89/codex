> [!definicao]
>
> **Descoberta de serviços** é saber, a cada instante, **quem existe e onde está**. O Istio não cria um cadastro próprio: ele lê o do Kubernetes e o repassa aos proxies.

> [!analogia] A lista telefônica viva
>
> A lista antiga era impressa uma vez por ano e já nascia errada. Esta muda **sozinha**: a pessoa trocou de número, a página troca; tirou férias, o nome some até ela voltar. Quem liga sempre usa a lista de agora.

```animacao
lista-telefonica-viva-istio
```

## As fontes da lista

| Fonte | O que traz |
| --- | --- |
| **Service** | O nome e o endereço fixo |
| **EndpointSlice** | Os endereços dos pods, e se cada um está pronto |
| **Pod** | Etiquetas (versão), máquina, zona e conta |
| **ServiceEntry** | O que você cadastrou à mão, de fora do cluster |
| **WorkloadEntry** | Máquinas virtuais que entraram no mesh |

## Veja a lista mudar

Um vigia pergunta ao proxy do site, a cada segundo, quantos endereços do frete ele conhece:

```bash
conta() {
  istioctl proxy-config endpoints deploy/site \
    --cluster "outbound|80||frete.default.svc.cluster.local" | grep -c HEALTHY
}

conta
kubectl scale deployment frete-v1 --replicas=4 && kubectl rollout status deployment frete-v1
conta
kubectl scale deployment frete-v1 --replicas=0 && sleep 5
conta
```

```text saída
2
deployment.apps/frete-v1 scaled
Waiting for deployment "frete-v1" rollout to finish: 1 of 4 updated replicas are available...
Waiting for deployment "frete-v1" rollout to finish: 2 of 4 updated replicas are available...
Waiting for deployment "frete-v1" rollout to finish: 3 of 4 updated replicas are available...
deployment "frete-v1" successfully rolled out
5
deployment.apps/frete-v1 scaled
1
```

Ninguém avisou o site. De 2 foi para 5, e de 5 para 1, sozinho.

## Pronto é diferente de ligado

Um pod pode estar **rodando** e ainda não **pronto**: carregando dados, por exemplo. Quem diz isso é a [sonda](/conceitos/probes) de prontidão (`readinessProbe`). Um frete que demora para ficar pronto:

```yaml lento.yaml
apiVersion: apps/v1
kind: Deployment
metadata: { name: frete-v3 }
spec:
  selector: { matchLabels: { app: frete, version: v3 } }
  template:
    metadata: { labels: { app: frete, version: v3 } }
    spec:
      containers:
        - name: frete
          image: hashicorp/http-echo:1.0
          args: ["-text=frete v3"]
          readinessProbe:
            httpGet: { path: /, port: 5678 }
            initialDelaySeconds: 15
```

Oito segundos depois de criar:

```bash
kubectl get pods -l version=v3
for i in $(seq 10); do kubectl exec deploy/site -- curl -s frete; done | sort | uniq -c
```

```text saída
NAME                        READY   STATUS    RESTARTS   AGE
frete-v3-785794f588-7vld6   1/2     Running   0          8s
     10 frete v2
```

O pod existe, está **1/2**, e nenhum pedido foi para ele. Sem a sonda, os primeiros clientes bateriam em um programa ainda abrindo.

## O DNS ainda tem um papel

O proxy não usa o DNS para achar o pod. Mas o **programa** precisa transformar `frete` em um endereço antes de abrir a ligação, e para isso pergunta ao [DNS do cluster](/conceitos/dns-no-kubernetes). Se o nome não existe lá, a chamada nem chega ao proxy.

```ramos
Que nome usar na chamada?
Mesmo namespace -> frete
Outro namespace -> frete.loja
Sem margem para dúvida -> frete.loja.svc.cluster.local
```

> [!nao] Service sem porta certa, e o Istio leva a culpa
>
> Se o `selector` do Service não bate com as etiquetas dos pods, a lista fica vazia e toda chamada volta **503**. Comece sempre por `kubectl get endpointslices`.

> [!atencao] A lista é a do Kubernetes
>
> Service dá o nome, pod pronto dá o endereço, e o istiod leva a novidade aos proxies em instantes. Capriche na sonda de prontidão: é ela que decide quem entra na lista.
