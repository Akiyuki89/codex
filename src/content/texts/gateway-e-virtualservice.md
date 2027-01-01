> [!definicao]
>
> Antes da Gateway API, o Istio criou os próprios tipos: o **Gateway** do grupo `networking.istio.io`, que abre portas em um proxy **já instalado**, e o **VirtualService**, que diz para onde vai cada pedido.

> [!analogia] O telefone e a linha
>
> Comprar o **aparelho** não dá linha. Assinar a **linha** não dá aparelho. São duas lojas e duas contas. Na API clássica é assim: você instala o proxy, e depois o Gateway diz que linhas ele atende. Na Gateway API, o combo vem junto.

```animacao
telefone-e-linha-istio
```

## Dois Gateways com o mesmo nome

| | Clássico | Gateway API |
| --- | --- | --- |
| Grupo | `networking.istio.io` | `gateway.networking.k8s.io` |
| Cria o proxy? | Não | Sim |
| Acha o proxy por | `selector`, com etiquetas do pod | É dele mesmo |
| Rotas em | `VirtualService` | `HTTPRoute`, `TCPRoute`... |

Com os dois instalados, `kubectl get gateway` mostra só **um** deles. Peça pelo nome completo:

```bash trecho
kubectl get gateways.networking.istio.io -A          # os clássicos
kubectl get gateways.gateway.networking.k8s.io -A    # os da Gateway API
```

## Primeiro, o aparelho

O perfil `default` do Istio instala um pronto, o famoso `istio-ingressgateway`. O jeito recomendado hoje é ter o **seu**, perto do app, com a ajuda da injeção:

```yaml aparelho.yaml
apiVersion: apps/v1
kind: Deployment
metadata: { name: entrada }
spec:
  selector: { matchLabels: { istio: entrada } }
  template:
    metadata:
      labels: { istio: entrada, sidecar.istio.io/inject: "true" }
      annotations: { inject.istio.io/templates: gateway } # um proxy sozinho, e não um ajudante
    spec:
      containers:
        - name: istio-proxy
          image: auto # o Istio troca pela imagem da versão dele
---
apiVersion: v1
kind: Service
metadata: { name: entrada }
spec:
  selector: { istio: entrada }
  ports: [{ name: http, port: 80, targetPort: 8080 }]
```

O pod tem uma caixa só, e ela é o Envoy:

```bash
kubectl get pod -l istio=entrada -o jsonpath='{.items[0].spec.containers[*].image}{"\n"}'
```

```text saída
docker.io/istio/proxyv2:1.32.2-distroless
```

## Depois, a linha e o destino

```yaml linha.yaml
apiVersion: networking.istio.io/v1
kind: Gateway
metadata: { name: loja }
spec:
  selector: { istio: entrada } # em que aparelho
  servers:
    - port: { number: 8080, name: http, protocol: HTTP }
      hosts: [loja.exemplo.com.br]
---
apiVersion: networking.istio.io/v1
kind: VirtualService
metadata: { name: loja }
spec:
  hosts: [loja.exemplo.com.br]
  gateways: [loja] # sem isto, a regra vale só dentro do mesh
  http:
    - match: [{ uri: { prefix: /frete } }]
      route: [{ destination: { host: frete, port: { number: 80 } } }]
    - match: [{ uri: { prefix: /pedidos/ } }]
      rewrite: { uri: / }
      route: [{ destination: { host: pedidos, port: { number: 80 } } }]
```

```bash
kubectl apply -f linha.yaml
kubectl port-forward service/entrada 8080:80 &
curl -s -H "Host: loja.exemplo.com.br" localhost:8080/frete
curl -s -H "Host: loja.exemplo.com.br" localhost:8080/pedidos/get | jq -r .url
```

```text saída
frete v2
http://loja.exemplo.com.br/get
```

## A ordem decide

Ao contrário da HTTPRoute, o VirtualService testa as regras **de cima para baixo** e para na primeira que casa. Uma regra geral no começo esconde todas as de baixo.

## O campo `gateways`

```ramos
O que está escrito em gateways?
Nada -> A regra vale só para chamadas dentro do mesh
O nome de um Gateway -> Vale só para quem entra por ele
O nome e a palavra mesh -> Vale para os dois
```

Se o Gateway mora em outro namespace, escreva `portaria/loja`.

**O caminho de um pedido**

```fluxo
O pedido chega ao Service e cai no pod do proxy
O Gateway diz se aquela porta e aquele endereço são atendidos
O VirtualService ligado a ele escolhe o serviço
O proxy fala direto com um pod do destino
```

> [!nao] O selector que não acha ninguém
>
> Se as etiquetas do `selector` não existem em nenhum pod, o Gateway é aceito e não acontece nada. `istioctl analyze` avisa com o código **IST0101**. Confira com `kubectl get pods -A -l istio=entrada`.

> [!atencao] Aparelho, linha e destino
>
> No modo clássico, você instala o proxy, o Gateway abre as portas nele, e o VirtualService escolhe o serviço. Continua com suporte e aparece em muito cluster. Para começar agora, prefira a Gateway API.
