> [!definicao]
>
> No modo **ambient**, quem leva o tráfego é o ztunnel de cada máquina. Para chegar ao outro cluster, ele fala com um **gateway leste-oeste** de lá, da classe `istio-east-west`. E há uma diferença de princípio: aqui, um serviço **não** se junta ao vizinho sozinho. Você marca quais são globais.

> [!analogia] A etiqueta "entrega em outra cidade"
>
> Com sidecar, a loja põe **tudo** o que tem no site das duas cidades. No ambient, cada produto fica só na loja de origem, até o dono colar a etiqueta "**entrega em outra cidade**". Dá um pouco mais de trabalho. Em troca, ninguém se espanta ao ver o estoque de teste à venda na capital.

```animacao
entrega-em-outra-cidade-istio
```

## O que muda na instalação

A [raiz comum](/conceitos/confianca-entre-clusters) e os segredos remotos são iguais aos do sidecar. Mudam três coisas. A primeira: duas opções ligadas no istiod, porque a fase é beta.

```yaml cluster-um.yaml
apiVersion: install.istio.io/v1alpha1
kind: IstioOperator
spec:
  profile: ambient
  components:
    pilot:
      k8s:
        env:
          - { name: AMBIENT_ENABLE_MULTI_NETWORK, value: "true" }
          - { name: AMBIENT_ENABLE_BAGGAGE, value: "true" }
  values:
    global:
      meshID: mesh1
      multiCluster: { clusterName: um }
      network: rede1
```

A segunda: a etiqueta de rede no `istio-system`, com nomes **diferentes**. A terceira: o gateway leste-oeste.

```yaml leste-oeste.yaml
apiVersion: gateway.networking.k8s.io/v1
kind: Gateway
metadata:
  name: istio-eastwestgateway
  namespace: istio-system
  labels: { topology.istio.io/network: rede1 }
spec:
  gatewayClassName: istio-east-west
  listeners:
    - name: mesh
      port: 15008
      protocol: HBONE
      tls:
        mode: Terminate
        options: { gateway.istio.io/tls-terminate-mode: ISTIO_MUTUAL }
```

```bash
kubectl --context um   label namespace istio-system topology.istio.io/network=rede1
kubectl --context dois label namespace istio-system topology.istio.io/network=rede2
istioctl install --context um -f cluster-um.yaml -y
kubectl --context um apply -f leste-oeste.yaml
```

Repita no cluster dois, com `dois` e `rede2`.

> [!sim] O que foi executado aqui
>
> O laboratório tem um cluster: a instalação do lado `um` e o gateway foram executados. A travessia até o outro cluster vem da documentação do Istio.

```bash
kubectl get gateway -n istio-system
kubectl get pods -n istio-system -l gateway.networking.k8s.io/gateway-name=istio-eastwestgateway
```

```text saída
NAME                    CLASS             ADDRESS         PROGRAMMED   AGE
istio-eastwestgateway   istio-east-west   10.96.119.100   False        15s
NAME                                     READY   STATUS    RESTARTS   AGE
istio-eastwestgateway-567b767c9b-dd62l   1/1     Running   0          15s
```

O pod do gateway está no ar, mas `PROGRAMMED` diz `False`: falta um **endereço alcançável** pelo outro cluster. O que aparece em `ADDRESS` é interno e só vale aqui dentro. Na nuvem, um balanceador resolve. No kind não há balanceador, e é preciso criar.

## Sem etiqueta, cada um no seu

Com os dois clusters prontos e o mesmo `frete` nos dois, cada `site` ouve só o `frete` **do próprio cluster**. Ninguém atravessa. Para juntar, marque o serviço **nos dois lados**:

```bash
kubectl --context um   label service frete -n loja istio.io/global=true
kubectl --context dois label service frete -n loja istio.io/global=true
```

Use o `teste.sh` da [instalação em dois clusters](/conceitos/instalar-o-istio-em-dois-clusters) antes e depois. Antes da etiqueta, uma resposta só; depois, as duas.

Para o ztunnel do cluster um, o outro lado inteiro aparece como **um** destino, o gateway de lá, com a contagem de pods atrás dele. Quem escolhe o pod é o gateway:

```bash
istioctl --context um ztunnel-config service
istioctl --context um ztunnel-config workload
```

## Por que cifrar duas vezes

**A viagem de um pedido**

```fluxo
O ztunnel do site monta um túnel para o ztunnel ou waypoint do frete
Esse túnel viaja dentro de outro, até o gateway leste-oeste
O gateway abre só o de fora e lê o nome do serviço
Escolhe um pod de lá e encaminha o de dentro, ainda fechado
O ztunnel de lá abre o último e entrega
```

Assim, o gateway encaminha sem ler o conteúdo, e cada lado ainda sabe quem é o outro.

## O que ainda não dá

| Situação | No Istio 1.32 |
| --- | --- |
| Um istiod só para vários clusters | Só multi-primary |
| Política de camada 7 | No waypoint do **destino**, no cluster dele |
| Configuração do serviço diferente em cada lado | Evite: deixe as etiquetas e regras iguais |
| Prazo de estabilidade | Fase beta: confira as notas de cada versão |

```ramos
Ambient ou sidecar para vários clusters?
Já uso sidecar em vários clusters -> Fique
Começo agora, e beta é aceitável -> Ambient
Preciso de primary-remote -> Sidecar
Produção que não aceita mudança de formato -> Sidecar, por enquanto
```

> [!nao] Etiqueta de um lado só
>
> Se só o cluster dois marca o serviço, o resultado difere conforme de onde sai a chamada, e o defeito parece sorteio. Ponha a etiqueta no **arquivo** do Service, para ela ir aos dois lados junto com ele.

> [!atencao] Só viaja o que tem etiqueta
>
> Duas opções no istiod, redes com nomes diferentes, um gateway leste-oeste por cluster e `istio.io/global=true` no serviço que deve atravessar.
