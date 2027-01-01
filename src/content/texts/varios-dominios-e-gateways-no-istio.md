> [!definicao]
>
> Um só gateway pode atender **muitos domínios**, porque separa os pedidos pelo nome. Você abre um **segundo gateway** quando muda quem pode chegar até ele, quem cuida dele ou quanto ele aguenta.

> [!analogia] A praça de alimentação e a doca
>
> Vinte restaurantes dividem **uma** praça, cada um com o seu letreiro. Ninguém constrói uma praça por restaurante. Já a entrada de mercadorias fica **atrás**, com outro portão. O motivo não é o número de lojas. É que o público não deve passar por ali.

```animacao
praca-de-alimentacao-istio
```

## Muitos nomes, uma porta

```yaml publico.yaml
apiVersion: gateway.networking.k8s.io/v1
kind: Gateway
metadata:
  name: publico
  annotations: { networking.istio.io/service-type: ClusterIP }
spec:
  gatewayClassName: istio
  allowedListeners: { namespaces: { from: All } } # aceita portas trazidas por outros
  listeners:
    - { name: loja, port: 80, protocol: HTTP, hostname: loja.exemplo.com.br }
    - { name: resto, port: 80, protocol: HTTP, hostname: "*.exemplo.com.br" }
---
apiVersion: gateway.networking.k8s.io/v1
kind: HTTPRoute
metadata: { name: loja }
spec:
  parentRefs: [{ name: publico, sectionName: loja }]
  rules: [{ backendRefs: [{ name: frete, port: 80 }] }]
---
apiVersion: gateway.networking.k8s.io/v1
kind: HTTPRoute
metadata: { name: resto }
spec:
  parentRefs: [{ name: publico, sectionName: resto }]
  rules: [{ backendRefs: [{ name: pedidos, port: 80 }] }]
```

Dois listeners na **mesma porta 80**. O nome exato ganha do asterisco, em qualquer ordem.

## Cada equipe traz a sua porta

Com cinquenta clientes, o arquivo do Gateway viraria uma fila de pedidos para uma equipe só. O **ListenerSet** deixa cada um acrescentar a sua, no próprio namespace, com o próprio certificado:

```yaml padaria.yaml
apiVersion: v1
kind: Namespace
metadata: { name: padaria }
---
apiVersion: gateway.networking.k8s.io/v1
kind: ListenerSet
metadata: { name: padaria, namespace: padaria }
spec:
  parentRef: { name: publico, namespace: default }
  listeners:
    - { name: http, port: 80, protocol: HTTP, hostname: padaria.exemplo.net }
---
apiVersion: gateway.networking.k8s.io/v1
kind: HTTPRoute
metadata: { name: padaria, namespace: padaria }
spec:
  parentRefs: [{ group: gateway.networking.k8s.io, kind: ListenerSet, name: padaria }]
  rules: [{ backendRefs: [{ name: frete, port: 80 }] }]
```

```bash
kubectl apply -f publico.yaml -f padaria.yaml
kubectl get listenerset -n padaria
kubectl port-forward service/publico-istio 8080:80 &
for nome in loja.exemplo.com.br ajuda.exemplo.com.br padaria.exemplo.net outro.net; do
  curl -s -o /dev/null -w "$nome  %{http_code}\n" -H "Host: $nome" localhost:8080/get
done
```

```text saída
NAME      ACCEPTED   PROGRAMMED   AGE
padaria   True       True         12s
loja.exemplo.com.br  200
ajuda.exemplo.com.br  200
padaria.exemplo.net  200
outro.net  404
```

Três domínios atendidos, e o quarto, que ninguém cadastrou, recebe 404.

## Outra porta: só para dentro

Um painel interno não deve ter rota nenhuma no gateway público. Crie outro, que não ganha IP da internet:

```yaml interno.yaml
apiVersion: gateway.networking.k8s.io/v1
kind: Gateway
metadata:
  name: interno
  annotations: { networking.istio.io/service-type: ClusterIP } # só o cluster alcança
spec:
  gatewayClassName: istio
  listeners: [{ name: http, port: 80, protocol: HTTP, hostname: "*.interno.exemplo" }]
```

```bash
kubectl apply -f interno.yaml
kubectl get deployment,service -l gateway.networking.k8s.io/gateway-name
```

```text saída
NAME                            READY   UP-TO-DATE   AVAILABLE   AGE
deployment.apps/interno-istio   1/1     1            1           8s
deployment.apps/publico-istio   1/1     1            1           21s

NAME                    TYPE        CLUSTER-IP     EXTERNAL-IP   PORT(S)            AGE
service/interno-istio   ClusterIP   10.96.9.62     <none>        15021/TCP,80/TCP   8s
service/publico-istio   ClusterIP   10.96.83.221   <none>        15021/TCP,80/TCP   21s
```

São dois proxies independentes: reiniciar um não mexe no outro. Na nuvem, uma anotação do provedor em `spec.infrastructure.annotations` pede um balanceador **interno**, para a rede da empresa.

## Quando abrir outro

```ramos
Preciso de outro gateway?
Só mais um domínio -> Não: outro listener
Uma equipe quer cuidar do próprio domínio -> Não: ListenerSet
Público de um lado, funcionários de outro -> Sim
Parceiros com mTLS obrigatório -> Sim
Um cliente cujo pico derruba os outros -> Sim
```

Cada gateway custa um balanceador na nuvem e, no mínimo, um pod. Dez gateways vazios custam como dez.

## Dimensionar o que ficou

```yaml trecho
apiVersion: autoscaling/v2
kind: HorizontalPodAutoscaler
metadata: { name: publico }
spec:
  scaleTargetRef: { apiVersion: apps/v1, kind: Deployment, name: publico-istio }
  minReplicas: 2 # nunca um só, em produção
  maxReplicas: 10
  metrics: [{ type: Resource, resource: { name: cpu, target: { type: Utilization, averageUtilization: 70 } } }]
```

> [!nao] Asterisco em tudo
>
> Um listener `*` com rotas de qualquer namespace deixa uma equipe publicar, por engano, no domínio da outra. Escreva o endereço em cada listener e escolha quem pode usá-lo com `allowedRoutes`.

> [!atencao] Uma praça, muitos letreiros
>
> Domínio novo é um listener ou um ListenerSet. Gateway novo é para público diferente, regra de segurança diferente ou carga que não pode atrapalhar as outras.
