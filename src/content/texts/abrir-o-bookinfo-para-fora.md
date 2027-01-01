> [!definicao]
>
> Para o app sair do cluster, são duas peças da Gateway API: um **Gateway**, que abre a porta, e uma **HTTPRoute**, que liga endereços a serviços.

> [!analogia] A loja nos fundos da galeria
>
> A loja existe, está arrumada e atende os vizinhos. Quem passa na rua não a vê. Falta uma **porta para a calçada** (Gateway) e uma **placa com seta** (HTTPRoute): "livros, por aqui".

```animacao
porta-para-a-calcada-istio
```

## A porta e a placa

```yaml entrada.yaml
apiVersion: gateway.networking.k8s.io/v1
kind: Gateway
metadata:
  name: livraria
  annotations:
    networking.istio.io/service-type: ClusterIP # sem pedir um IP público
spec:
  gatewayClassName: istio
  listeners:
    - { name: http, port: 80, protocol: HTTP }
---
apiVersion: gateway.networking.k8s.io/v1
kind: HTTPRoute
metadata:
  name: livraria
spec:
  parentRefs: [{ name: livraria }] # em qual porta esta placa está pregada
  rules:
    - matches:
        - path: { type: Exact, value: /productpage }
        - path: { type: PathPrefix, value: /static }
        - path: { type: Exact, value: /login }
        - path: { type: Exact, value: /logout }
        - path: { type: PathPrefix, value: /api/v1/products }
      backendRefs: [{ name: productpage, port: 9080 }]
```

Só os caminhos da lista passam. Todo o resto recebe 404 na própria portaria.

```bash
kubectl apply -f entrada.yaml
```

```text saída
gateway.gateway.networking.k8s.io/livraria created
httproute.gateway.networking.k8s.io/livraria created
```

## O que o Istio criou

```bash
kubectl get gateway,deployment,service -l gateway.networking.k8s.io/gateway-name=livraria
kubectl get gateway livraria
```

```text saída
NAME                             READY   UP-TO-DATE   AVAILABLE   AGE
deployment.apps/livraria-istio   1/1     1            1           8s

NAME                     TYPE        CLUSTER-IP    EXTERNAL-IP   PORT(S)            AGE
service/livraria-istio   ClusterIP   10.96.29.54   <none>        15021/TCP,80/TCP   8s
NAME       CLASS   ADDRESS                                    PROGRAMMED   AGE
livraria   istio   livraria-istio.default.svc.cluster.local   True         9s
```

Você não pediu Deployment nem Service: o Istio viu o Gateway e montou um **Envoy** só para ele. **PROGRAMMED True** quer dizer que a porta está aberta.

## Chegue até ela

Em uma nuvem, a porta ganharia um IP público. No computador, abra um túnel e deixe este terminal aberto:

```bash
kubectl port-forward service/livraria-istio 8080:80
```

Em outro terminal:

```bash
curl -s -o /dev/null -w "%{http_code}\n" localhost:8080/productpage
curl -s -o /dev/null -w "%{http_code}\n" localhost:8080/segredo
```

```text saída
200
404
```

Agora abra `http://localhost:8080/productpage` no navegador e recarregue algumas vezes: as estrelas somem, ficam pretas, ficam vermelhas. São as três versões de `reviews`.

```ramos
O que apareceu?
200 e a página -> Tudo certo
404 -> O caminho não está na HTTPRoute
503 -> O app ainda não subiu
Conexão recusada -> O túnel caiu, rode o port-forward de novo
```

## Quando houver nuvem

Tire a anotação `service-type`. O Istio cria então um Service do tipo LoadBalancer, a nuvem entrega um endereço e ele aparece na coluna ADDRESS. HTTPS e domínio ficam para o [módulo de gateways](/conceitos/https-no-gateway-do-istio).

> [!nao] O túnel morre quando o pod muda
>
> O `port-forward` fica preso a um pod. Se ele for recriado, o túnel cai e o navegador mostra "conexão recusada". Rode o comando outra vez. É ferramenta de estudo, e nunca de produção.

> [!atencao] Porta e placa
>
> Gateway abre, HTTPRoute aponta. O Istio monta o proxy da entrada sozinho, e o que não está na lista de caminhos recebe 404.
