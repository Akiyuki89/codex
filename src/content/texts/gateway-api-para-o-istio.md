> [!definicao]
>
> A **Gateway API** é o padrão do Kubernetes para descrever **como o tráfego entra e para onde vai**. Ela substitui o antigo Ingress e funciona com vários produtos, entre eles o Istio.

> [!analogia] O prédio comercial
>
> A **construtora** diz que tipo de portaria existe (GatewayClass). O **síndico** abre uma portaria com endereço e horário (Gateway). Cada **empresa** cola na recepção o próprio aviso: "contabilidade é no terceiro andar" (HTTPRoute). Ninguém precisa pedir ao síndico para mudar o próprio aviso.

```animacao
portaria-do-predio-istio
```

## Três peças, três donos

| Peça | Quem escreve | O que diz |
| --- | --- | --- |
| **GatewayClass** | Quem instalou o produto | "Aqui, as portarias são feitas pelo Istio" |
| **Gateway** | A equipe de infraestrutura | "Escute na porta 443, para `loja.exemplo.com.br`" |
| **HTTPRoute** | A equipe do serviço | "`/frete` vai para o serviço frete" |

O Ingress juntava tudo em um arquivo só, e o que faltava ia parar em anotações diferentes em cada produto.

## As peças não vêm no cluster

O Kubernetes aceita tipos novos por meio de **CRDs** (definições de tipos). A Gateway API é um pacote delas. Confira se já estão lá:

```bash
kubectl get crd gateways.gateway.networking.k8s.io
```

```text saída
Error from server (NotFound): customresourcedefinitions.apiextensions.k8s.io "gateways.gateway.networking.k8s.io" not found
```

"NotFound" quer dizer que falta instalar. O guia do Istio 1.32 usa a versão 1.7.0:

```bash
kubectl apply --server-side -f https://github.com/kubernetes-sigs/gateway-api/releases/download/v1.7.0/standard-install.yaml
```

```text saída
customresourcedefinition.apiextensions.k8s.io/backendtlspolicies.gateway.networking.k8s.io serverside-applied
customresourcedefinition.apiextensions.k8s.io/gatewayclasses.gateway.networking.k8s.io serverside-applied
customresourcedefinition.apiextensions.k8s.io/gateways.gateway.networking.k8s.io serverside-applied
customresourcedefinition.apiextensions.k8s.io/grpcroutes.gateway.networking.k8s.io serverside-applied
customresourcedefinition.apiextensions.k8s.io/httproutes.gateway.networking.k8s.io serverside-applied
customresourcedefinition.apiextensions.k8s.io/listenersets.gateway.networking.k8s.io serverside-applied
customresourcedefinition.apiextensions.k8s.io/referencegrants.gateway.networking.k8s.io serverside-applied
customresourcedefinition.apiextensions.k8s.io/tcproutes.gateway.networking.k8s.io serverside-applied
customresourcedefinition.apiextensions.k8s.io/tlsroutes.gateway.networking.k8s.io serverside-applied
customresourcedefinition.apiextensions.k8s.io/udproutes.gateway.networking.k8s.io serverside-applied
validatingadmissionpolicy.admissionregistration.k8s.io/safe-upgrades.gateway.networking.k8s.io serverside-applied
validatingadmissionpolicybinding.admissionregistration.k8s.io/safe-upgrades.gateway.networking.k8s.io serverside-applied
```

O pacote **standard** traz o que já é estável, e basta para o curso. Existe também o `experimental-install.yaml`, com tipos que ainda podem mudar. Escolha um só: o cluster recusa instalar o experimental por cima do padrão.

## Quem atende neste cluster?

Com o Istio instalado, as classes aparecem sozinhas:

```bash
kubectl get gatewayclass
```

```text saída
NAME             CONTROLLER                    ACCEPTED   AGE
istio            istio.io/gateway-controller   True       12s
istio-remote     istio.io/unmanaged-gateway    True       12s
istio-waypoint   istio.io/mesh-controller      True       12s
```

- **istio**: portarias comuns, de entrada e saída.
- **istio-remote**: portarias que ficam em outro cluster.
- **istio-waypoint**: a peça de camada 7 do modo ambient.

A última linha explica por que a Gateway API é obrigatória para quem quer waypoints.

## Também dentro do cluster

O nome engana: uma HTTPRoute vale para o tráfego **entre serviços**. Basta apontar o "pai" para um Service em vez de um Gateway:

```yaml trecho
spec:
  parentRefs:
    - { group: "", kind: Service, name: frete } # quem chamar "frete" segue esta rota
```

> [!nao] Usar a anotação do Ingress na HTTPRoute
>
> Anotações como `nginx.ingress.kubernetes.io/...` são de outro produto e serão ignoradas em silêncio. Na Gateway API, quase tudo que era anotação virou campo.

> [!atencao] Classe, portaria e rota
>
> A Gateway API divide a entrada em classe, portaria e rota, cada uma com o seu dono. No Istio, ela serve para a entrada, a saída e o tráfego interno. É preciso instalar os tipos antes de usar.
