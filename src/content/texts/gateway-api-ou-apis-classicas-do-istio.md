> [!definicao]
>
> O Istio entende **duas famílias** de regras: a Gateway API, padrão do Kubernetes, e as APIs clássicas, só dele. O projeto diz que a primeira será a escolha padrão no futuro, e não marcou data para retirar a segunda.

> [!analogia] O padrão novo de tomada
>
> A casa antiga tem tomadas de dois furos, e funcionam. A casa nova já sai com o **padrão de três pinos**, que serve para aparelho de qualquer marca. Ninguém quebra a parede inteira por isso. Na próxima reforma, troca. O que não dá é forçar os **dois plugues** no mesmo buraco.

```animacao
tomada-de-tres-pinos-istio
```

## A mesma regra, nas duas

```yaml nova.yaml
apiVersion: gateway.networking.k8s.io/v1
kind: HTTPRoute
metadata: { name: frete }
spec:
  parentRefs: [{ group: "", kind: Service, name: frete }]
  rules:
    - filters:
        - type: ResponseHeaderModifier
          responseHeaderModifier: { set: [{ name: regra, value: HTTPRoute }] }
      backendRefs: [{ name: frete, port: 80 }]
```

```yaml classica.yaml
apiVersion: networking.istio.io/v1
kind: VirtualService
metadata: { name: frete }
spec:
  hosts: [frete]
  http:
    - headers: { response: { set: { regra: VirtualService } } }
      route: [{ destination: { host: frete } }]
```

As duas põem um cabeçalho na resposta, para você ver quem agiu.

## E se as duas existirem?

```bash
kubectl apply -f nova.yaml
kubectl exec deploy/site -- curl -sI frete | grep regra
kubectl apply -f classica.yaml
kubectl exec deploy/site -- curl -sI frete | grep regra
```

```text saída
httproute.gateway.networking.k8s.io/frete created
regra: HTTPRoute
virtualservice.networking.istio.io/frete created
regra: HTTPRoute
```

Com as duas aplicadas, a `HTTPRoute` venceu, e o `VirtualService` foi ignorado **em silêncio**: nenhum erro, nenhum aviso. Quem mexer no arquivo clássico vai mudar uma regra que não vale mais.

## O que cada uma tem

| | Gateway API | Clássicas |
| --- | --- | --- |
| Rota por caminho, cabeçalho, método, peso | Sim | Sim |
| Prazo | Sim | Sim |
| Novas tentativas | Ainda experimental | Sim |
| Espelhar tráfego | Sim | Sim |
| CORS | Sim | Sim |
| Injetar atraso e erro | Não | Sim |
| Casar endereço por expressão regular | Caminho e cabeçalho | Caminho, cabeçalho e mais |
| Cria o proxy da entrada | Sim | Não |
| Vale em waypoint | Estável | Alfa |
| Vale em outros produtos | Sim | Não |
| Um dono para a porta, outro para a rota | Sim, com permissão | Só por convenção |

O `DestinationRule` fica fora da disputa. Balanceamento, circuit breaker e conexões são dele nos **dois** casos: ele combina com HTTPRoute sem problema.

## Escolha

```ramos
Onde você está?
Mesh novo -> Gateway API
Modo ambient -> Gateway API
Cluster antigo cheio de VirtualService -> Fique, e use a nova nos serviços novos
Preciso injetar falhas -> VirtualService só nesse serviço, em sidecar
Troco de produto daqui a um ano, talvez -> Gateway API
```

## Trocar sem pressa

**Um serviço por vez**

```fluxo
Escreva a HTTPRoute igual ao VirtualService
Aplique em um namespace de teste e compare as respostas
No serviço de verdade, aplique a nova e apague a antiga na mesma mudança
Confira com o istioctl proxy-config routes
```

O programa `ingress2gateway`, do Kubernetes, lê Gateways e VirtualServices do Istio e escreve um rascunho das rotas novas.

> [!nao] Metade de uma, metade da outra
>
> Um Gateway clássico não aceita HTTPRoute, e um Gateway da Gateway API até aceita VirtualService, mas a dupla confunde quem chega depois. Escolha uma família por **serviço** e anote no README.

> [!atencao] Padrão novo na próxima reforma
>
> Comece pela Gateway API, mantenha o que funciona e nunca ponha as duas no mesmo serviço. O `DestinationRule` serve às duas.
