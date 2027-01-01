> [!definicao]
>
> Antes do primeiro byte útil, uma conexão nova gasta idas e voltas para se apresentar e combinar a cifra. **Keep-alive** é deixar a conexão aberta para o próximo pedido. **HTTP/2** vai além: vários pedidos dividem a mesma conexão ao mesmo tempo.

> [!analogia] Desligar o telefone a cada frase
>
> Você liga, diz "oi", desliga. Liga de novo, diz "tudo bem?", desliga. Metade do tempo é **discar e esperar chamar**. Ficar na linha resolve. E uma **conferência**, em que todos falam sem esperar a vez, resolve melhor ainda.

```animacao
telefone-a-cada-frase-istio
```

## Veja a diferença

O Fortio faz o mesmo teste duas vezes: reaproveitando a conexão e abrindo uma nova a cada pedido.

```bash dois.sh
for modo in true false; do
  kubectl exec -n sidecar deploy/medidor -c fortio -- \
    fortio load -keepalive=$modo -qps 200 -c 4 -t 8s -quiet -json - http://alvo/ 2>/dev/null |
  jq -r --arg m $modo '"keep-alive \($m):  p50 \(.DurationHistogram.Percentiles[] | select(.Percentile == 50) | .Value * 1000 * 100 | round / 100) ms   conexões \(.Sockets | add // length)"'
done
```

```bash
bash dois.sh
```

```text saída
keep-alive true:  p50 1.36 ms   conexões 4
keep-alive false:  p50 1.63 ms   conexões 1604
```

Os mesmos 1.600 pedidos: **4** conexões de um jeito, cerca de **1.600** do outro. O pedido do meio ficou uns 20% mais lento, e isso com os dois no mesmo computador. Em uma rede de verdade, cada conexão nova espera uma ida e volta, e a diferença cresce.

Aqui há um detalhe a favor do mesh. A conexão cara, a **cifrada**, é entre os dois proxies, e eles a mantêm aberta mesmo que o programa desligue a dele a cada pedido.

## Os ajustes

```yaml conexoes.yaml
apiVersion: networking.istio.io/v1
kind: DestinationRule
metadata: { name: alvo, namespace: sidecar }
spec:
  host: alvo
  trafficPolicy:
    connectionPool:
      tcp:
        connectTimeout: 2s
        maxConnectionDuration: 30m     # renove de vez em quando
      http:
        idleTimeout: 60s               # feche a que ficou parada
        h2UpgradePolicy: UPGRADE       # entre os proxies, use HTTP/2
        maxRequestsPerConnection: 0    # 0 é sem limite
```

Conte as conexões que chegam ao proxy do alvo, antes e depois, com 16 pedidos ao mesmo tempo:

```bash conta.sh
c() { kubectl exec -n sidecar deploy/medidor -c istio-proxy -- pilot-agent request GET clusters 2>/dev/null |
  grep '|80||alvo.sidecar' | grep -E "::$1::" | head -1 | sed 's/.*:://'; }
a=$(c cx_total)
kubectl exec -n sidecar deploy/medidor -c fortio -- fortio load -qps 0 -c 16 -t 4s -quiet http://alvo/ >/dev/null 2>&1
echo "conexões novas entre os proxies: $(( $(c cx_total) - a ))"
```

```bash
bash conta.sh
kubectl apply -f conexoes.yaml
bash conta.sh
```

```text saída
conexões novas entre os proxies: 8
destinationrule.networking.istio.io/alvo created
conexões novas entre os proxies: 2
```

Os mesmos 16 pedidos ao mesmo tempo. Com HTTP/1.1, cada conexão leva um pedido por vez, e o proxy precisou abrir várias. Com HTTP/2, **duas** deram conta, uma para cada linha de trabalho do proxy.

## Quando o HTTP/2 atrapalha

```ramos
Devo ligar h2UpgradePolicy?
Muitos pedidos pequenos entre dois serviços -> Sim
Respostas enormes, downloads -> Não: um pedido grande segura os outros na mesma conexão
gRPC -> Já é HTTP/2, não precisa
Rede que perde pacotes -> Cuidado: a perda para todos os que dividem a conexão
```

## A conexão que morre sozinha

**O 503 que aparece uma vez por hora**

```fluxo
O destino fecha conexões paradas depois de 60 segundos
O proxy do cliente guarda por uma hora
Um pedido sai no mesmo instante em que o destino fecha
Resultado: 503, com a marca UC nos registros
```

O conserto é o cliente desistir **antes** do servidor: `idleTimeout` menor que o do programa de destino. Com uma [nova tentativa](/conceitos/novas-tentativas-no-istio) nos pedidos que podem repetir, o usuário nem percebe.

> [!nao] `maxRequestsPerConnection: 1` esquecido
>
> Alguém pôs para investigar um problema e deixou. Cada pedido abre uma conexão nova, com cifra e tudo, e o tempo dobra. Procure por ele antes de comprar mais máquinas.

> [!atencao] Fique na linha
>
> Reaproveitar conexão rende mais que quase todo ajuste fino. Confira se o programa usa keep-alive, deixe o tempo ocioso do cliente menor que o do servidor e ligue HTTP/2 onde há muitos pedidos pequenos.
