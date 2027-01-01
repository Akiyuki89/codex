> [!definicao]
>
> O **Kubernetes** é o sistema que roda programas em um conjunto de máquinas (o **cluster**). O Istio mora dentro dele e usa as peças dele, então vale conhecer seis nomes antes.

> [!analogia] O shopping
>
> O **cluster** é o prédio. Cada **pod** é uma loja aberta. O **Deployment** é o contrato que diz "quero três lojas iguais"; se uma fecha, abre outra. O **Service** é o número no painel da entrada, que não muda mesmo que a loja troque de sala. O **namespace** é o andar.

```animacao
painel-do-shopping-istio
```

## As seis palavras

| Palavra | O que é | Por que importa no Istio |
| --- | --- | --- |
| **Pod** | Uma ou mais caixas (contêineres) que dividem o mesmo endereço de rede | O proxy do modo sidecar entra aqui |
| **Deployment** | Mantém N pods iguais no ar | Versão 1 e versão 2 serão dois Deployments |
| **Service** | Nome fixo e endereço fixo para um grupo de pods | As regras do Istio falam com o nome do Service |
| **Namespace** | Uma divisão do cluster | Você liga o Istio por namespace |
| **Label** (etiqueta) | Um par `chave: valor` colado em qualquer coisa | É assim que uma regra escolhe os seus alvos |
| **ServiceAccount** | A identidade de um pod dentro do cluster | Vira o crachá do serviço no mesh |

## Um serviço inteiro, em um arquivo

```yaml frete.yaml
apiVersion: v1
kind: ServiceAccount
metadata: { name: frete }
---
apiVersion: v1
kind: Service
metadata: { name: frete }
spec:
  selector: { app: frete } # entrega para os pods com esta etiqueta
  ports: [{ name: http, port: 80, targetPort: 8080 }]
---
apiVersion: apps/v1
kind: Deployment
metadata: { name: frete-v1 }
spec:
  replicas: 2
  selector: { matchLabels: { app: frete, version: v1 } }
  template:
    metadata: { labels: { app: frete, version: v1 } }
    spec:
      serviceAccountName: frete
      containers:
        - name: frete
          image: mccutchen/go-httpbin:v2.15.0
          ports: [{ containerPort: 8080 }]
```

Entregue o arquivo e veja o que apareceu:

```bash
kubectl apply -f frete.yaml
```

```text saída
serviceaccount/frete created
service/frete created
deployment.apps/frete-v1 created
```

```bash
kubectl get pods,services --show-labels
```

```text saída
NAME                            READY   STATUS    RESTARTS   AGE   LABELS
pod/frete-v1-66fcd4d76c-4bg4m   1/1     Running   0          5s    app=frete,version=v1
pod/frete-v1-66fcd4d76c-qgfgv   1/1     Running   0          5s    app=frete,version=v1

NAME            TYPE        CLUSTER-IP      EXTERNAL-IP   PORT(S)   AGE   LABELS
service/frete   ClusterIP   10.96.168.132   <none>        80/TCP    5s    <none>
```

Duas etiquetas merecem atenção, porque o Istio olha para elas:

- **`app`** diz qual é o serviço.
- **`version`** diz qual é a versão. É ela que permite mandar 10% para a nova.

## A porta tem nome

Repare em `name: http` no Service. No Kubernetes puro esse nome é enfeite. No Istio, ele diz **que língua** se fala naquela porta, e muda o que o mesh consegue fazer. O artigo [Nome da porta](/conceitos/nome-da-porta-e-protocolo-no-istio) mostra a lista.

## Os cinco comandos que você mais vai usar

```bash trecho
kubectl get pods                 # o que está rodando
kubectl describe pod NOME        # a história de um pod, com os erros
kubectl logs NOME                # o que o programa escreveu
kubectl apply -f arquivo.yaml    # criar ou atualizar
kubectl delete -f arquivo.yaml   # apagar o que o arquivo criou
```

> [!nao] Apagar o pod para "desligar" o serviço
>
> O Deployment percebe que falta um e cria outro em segundos. Para desligar, mude a quantidade para zero ou apague o Deployment.

> [!atencao] Seis nomes bastam
>
> Pod roda, Deployment mantém, Service dá nome, namespace separa, etiqueta marca e ServiceAccount identifica. O Istio se apoia em cada uma delas, em especial nas etiquetas app e version.
