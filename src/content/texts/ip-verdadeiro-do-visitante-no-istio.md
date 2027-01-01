> [!definicao]
>
> O **IP verdadeiro** é o endereço de quem fez o pedido. Quando ele passa por balanceadores e proxies, o que chega é o endereço do **último intermediário**. O original viaja em um cabeçalho, o `X-Forwarded-For`.

> [!analogia] Os carimbos da encomenda
>
> O pacote sai de Manaus, passa por Brasília e chega a Porto Alegre. O carteiro que toca a campainha é o de **Porto Alegre**, e não o remetente. A história está nos **carimbos** da caixa. Só que o primeiro foi o próprio remetente quem escreveu, e ele pode escrever o que quiser. Os carimbos em que se confia são os da **agência**.

```animacao
carimbos-da-encomenda-istio
```

## Onde o endereço se perde

**O que cada um vê**

```fluxo
O visitante 203.0.113.9 chama
O balanceador da nuvem repassa, e o gateway vê o endereço do balanceador
Dentro do cluster, o nó pode trocar o endereço de novo
O app vê o endereço do gateway
```

## A lista, e a mentira

```yaml loja.yaml
apiVersion: gateway.networking.k8s.io/v1
kind: Gateway
metadata:
  name: loja
  annotations: { networking.istio.io/service-type: ClusterIP }
spec:
  gatewayClassName: istio
  listeners: [{ name: http, port: 80, protocol: HTTP }]
---
apiVersion: gateway.networking.k8s.io/v1
kind: HTTPRoute
metadata: { name: loja }
spec:
  parentRefs: [{ name: loja }]
  rules: [{ backendRefs: [{ name: pedidos, port: 80 }] }]
```

Um visitante manda um `X-Forwarded-For` inventado. O que o app recebe?

```bash
kubectl apply -f loja.yaml
kubectl port-forward service/loja-istio 8080:80 &
curl -s -H "X-Forwarded-For: 1.1.1.1" localhost:8080/headers |
  jq '.headers | {"X-Forwarded-For", "X-Envoy-External-Address"}'
```

```text saída
{
  "X-Forwarded-For": [
    "1.1.1.1,10.244.0.245"
  ],
  "X-Envoy-External-Address": [
    "127.0.0.1"
  ]
}
```

O `1.1.1.1` era **inventado**, e continua lá. O gateway só acrescentou, no fim, o endereço que ele viu (aqui, um interno, por causa do `port-forward`). Quem pega o primeiro da lista acredita em qualquer visitante.

Já o `X-Envoy-External-Address` é escrito pelo gateway, e não pelo visitante. É esse que vamos acertar.

## Conte os seus intermediários

Imagine uma CDN na frente do balanceador, os dois seus. Diga ao gateway que há **dois** intermediários de confiança:

```yaml topologia.yaml
apiVersion: gateway.networking.k8s.io/v1
kind: Gateway
metadata:
  name: loja
  annotations: { networking.istio.io/service-type: ClusterIP }
spec:
  gatewayClassName: istio
  infrastructure:
    annotations:
      proxy.istio.io/config: '{"gatewayTopology": {"numTrustedProxies": 2}}'
  listeners: [{ name: http, port: 80, protocol: HTTP }]
```

Agora simule o pedido depois de passar pelos dois. O visitante mentiu (`1.1.1.1`), a CDN anotou o verdadeiro (`203.0.113.9`) e o balanceador anotou a CDN (`198.51.100.4`):

```bash
kubectl apply -f topologia.yaml
curl -s -H "X-Forwarded-For: 1.1.1.1, 203.0.113.9, 198.51.100.4" localhost:8080/headers |
  jq -r '.headers["X-Envoy-External-Address"][0]'
```

```text saída
203.0.113.9
```

O gateway contou **de trás para a frente**, dois lugares, e ignorou a mentira. O app deve ler o `X-Envoy-External-Address`, já resolvido.

## Bloquear ou liberar por IP

```yaml escritorio.yaml
apiVersion: security.istio.io/v1
kind: AuthorizationPolicy
metadata: { name: so-escritorio }
spec:
  targetRefs: [{ group: gateway.networking.k8s.io, kind: Gateway, name: loja }]
  action: ALLOW
  rules: [{ from: [{ source: { remoteIpBlocks: ["203.0.113.0/24"] } }] }]
```

```bash
kubectl apply -f escritorio.yaml
for ip in 203.0.113.9 192.0.2.50; do
  curl -s -o /dev/null -w "$ip  %{http_code}\n" -H "X-Forwarded-For: $ip, 198.51.100.4" localhost:8080/get
done
```

```text saída
203.0.113.9  200
192.0.2.50  403
```

- **`remoteIpBlocks`** usa o visitante, contado como acima.
- **`ipBlocks`** usa quem abriu a conexão, ou seja, o balanceador.

## Quando não há cabeçalho

```ramos
Quem está na frente do gateway?
CDN ou balanceador que lê HTTP -> numTrustedProxies com o número deles
Balanceador que só passa TCP, e guarda o endereço -> externalTrafficPolicy Local no Service
Balanceador que só passa TCP, e fala PROXY protocol -> gatewayTopology com proxyProtocol
Nada na frente -> Zero intermediários: é o padrão
```

O `externalTrafficPolicy: Local` diz ao Kubernetes para não passar o pedido para outra máquina, que é quando ele troca o endereço. Em troca, só recebem tráfego as máquinas que têm um pod do gateway. Esta linha e a do PROXY protocol vêm da documentação: pedem um balanceador de verdade.

> [!nao] Contar um intermediário a mais
>
> Se você diz 2 e só existe 1, o gateway acredita no lugar da lista que o **visitante** escreveu. Qualquer um passa pelo bloqueio inventando um IP. Conte de novo a cada mudança na frente do cluster.

> [!atencao] Confie só nos carimbos da agência
>
> O primeiro endereço da lista pode ser mentira. Diga ao gateway quantos intermediários são seus, e leia o `X-Envoy-External-Address`.
