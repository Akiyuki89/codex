> [!definicao]
>
> No modo **sidecar**, o Istio coloca um proxy **dentro de cada pod**, ao lado do seu programa. Os dois dividem a rede, e tudo o que entra ou sai passa pelo proxy.

> [!analogia] A moto com carrinho
>
> O nome vem daí: o *sidecar* é o carrinho preso à moto. Aonde a moto vai, ele vai. Quem está nele lê o mapa e fala com os guardas; quem dirige só **dirige**. E cada moto precisa do seu carrinho.

```animacao
moto-com-carrinho-istio
```

## Veja quem mora no pod

```bash
kubectl get pod -l app=site -o json | jq -r '.items[0].spec |
  (.initContainers[] | "ajudante: \(.name)  reinicia: \(.restartPolicy // "não")"),
  (.containers[]     | "programa: \(.name)")'
```

```text saída
ajudante: istio-validation  reinicia: não
ajudante: istio-proxy  reinicia: Always
programa: site
```

- **istio-validation**: confere se o desvio do tráfego está no lugar e vai embora.
- **istio-proxy**: o proxy. O `reinicia: Always` faz dele um **sidecar nativo**.
- **site**: o seu programa, sem nenhuma mudança.

## Sidecar nativo: a ordem certa

Por anos, o proxy era só mais uma caixa, e isso dava dois problemas: o programa podia começar **antes** de o proxy estar pronto, e uma tarefa que termina nunca acabava, porque o proxy seguia vivo. O Kubernetes criou então um tipo próprio de ajudante, e o Istio atual o usa quando o cluster permite.

**A vida de um pod**

```fluxo
O proxy começa e fica pronto
O programa começa, já com a rede protegida
O programa termina
O proxy termina por último
```

## O mesmo endereço

O pod tem **um** endereço de rede, dividido pelas caixas. Por isso o proxy consegue ficar no caminho sem ninguém mudar nada:

```bash
kubectl exec deploy/site -c site -- hostname -i
kubectl exec deploy/site -c istio-proxy -- pilot-agent request GET server_info |
  jq -r '.node.id'
```

```text saída
10.244.0.93
sidecar~10.244.0.93~site-79977674f5-xpmf6.default~default.svc.cluster.local
```

O nome do proxy, visto pelo istiod, traz o mesmo endereço do pod.

## O preço

Cada carrinho pesa. O padrão do Istio **reserva** isto por pod:

```bash
kubectl get pod -l app=site -o json |
  jq -c '.items[0].spec.initContainers[] | select(.name=="istio-proxy") | .resources'
```

```text saída
{"limits":{"cpu":"2","memory":"1Gi"},"requests":{"cpu":"100m","memory":"128Mi"}}
```

Com 300 pods, são 30 processadores e quase 38 GB **reservados** só para proxies, mesmo que usem bem menos. Há como [ajustar](/conceitos/recursos-do-proxy-do-istio). Foi esse custo que deu origem ao modo ambient.

## Vantagens e desvantagens

| A favor | Contra |
| --- | --- |
| Tudo de camada 7, em todo pod | Memória em cada pod |
| Cada pod isolado: o problema de um não atinge o vizinho | Ligar ou atualizar pede **recriar** os pods |
| O modo mais testado, desde 2017 | O proxy faz parte do pod, e alguns programas estranham |

> [!nao] Atualizar o Istio e esquecer dos sidecars
>
> O istiod novo não troca os proxies que já estão nos pods. Eles só mudam quando o pod é recriado. `istioctl proxy-status` mostra a versão de cada um.

> [!atencao] Um carrinho por moto
>
> O proxy mora no pod, divide o endereço e chega antes do programa. Você ganha tudo de camada 7 e paga com memória em cada pod e com reinícios nas trocas.
