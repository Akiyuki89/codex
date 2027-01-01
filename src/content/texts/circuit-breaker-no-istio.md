> [!definicao]
>
> **Circuit breaker** é o disjuntor das chamadas. Você diz quantas podem estar em andamento. As que passarem disso recebem **503** na hora, sem chegar ao serviço.

> [!analogia] O disjuntor da casa
>
> Ferro, chuveiro e forno ligados juntos esquentam o fio dentro da parede. O **disjuntor cai** antes do incêndio. Dá raiva ficar no escuro, mas a casa continua de pé, e basta desligar um aparelho. Ele não conserta nada: ele **evita o pior**.

```animacao
disjuntor-da-casa-istio
```

## O problema: a fila invisível

Quando um serviço fica lento, as chamadas não falham. Elas **se acumulam**. Cada uma segura memória nos dois lados, até alguém cair. Recusar cedo é melhor: quem chama recebe um "não" em milésimos e decide o que fazer.

## Ligando

```yaml disjuntor.yaml
apiVersion: networking.istio.io/v1
kind: DestinationRule
metadata:
  name: pedidos
spec:
  host: pedidos
  trafficPolicy:
    connectionPool:
      tcp:
        maxConnections: 2             # conexões abertas
      http:
        http1MaxPendingRequests: 1    # esperando uma conexão livre
```

São números de laboratório, baixos para o disjuntor cair. Cabem duas em andamento e uma na espera. O resto é recusado.

## Dentro do limite

O **Fortio** é um programa que faz muitas chamadas. Aqui, 2 ao mesmo tempo, 40 no total, em um caminho que leva 100 ms:

```bash
kubectl exec deploy/fortio -c fortio -- \
  fortio load -quiet -c 2 -qps 0 -n 40 http://pedidos/delay/0.1 2>&1 | grep '^Code'
```

```text saída
Code 200 : 40 (100.0 %)
```

## Acima do limite

Dez ao mesmo tempo:

```bash
kubectl exec deploy/fortio -c fortio -- \
  fortio load -quiet -c 10 -qps 0 -n 100 http://pedidos/delay/0.1 2>&1 | grep '^Code'
```

```text saída
Code 200 : 30 (30.0 %)
Code 503 : 70 (70.0 %)
```

Parte passou, e o resto voltou com 503. Quem recusou foi o proxy do **Fortio**, antes de chamar. A métrica dele conta, com a marca `UO`, de *upstream overflow*:

```bash
kubectl exec deploy/fortio -c istio-proxy -- pilot-agent request GET stats/prometheus \
  | grep '^istio_requests_total' | grep -oE 'response_code="[0-9]+"|response_flags="[^"]+"|} [0-9]+$'
```

```text saída
response_code="200" response_flags="-" } 70
response_code="503" response_flags="UO" } 70
```

A resposta também traz um aviso, para o programa saber que não foi o serviço. Doze chamadas juntas, e a primeira recusada:

```bash
kubectl exec deploy/site -- sh -c 'for i in $(seq 12); do
  curl -si pedidos/delay/0.5 -o /tmp/r$i & done; wait; cat $(grep -l overflow /tmp/r* | head -1)'
```

```text saída
HTTP/1.1 503 Service Unavailable
x-envoy-overloaded: true
content-length: 81
content-type: text/plain
date: Thu, 31 Dec 2026 18:00:26 GMT
server: envoy

upstream connect error or disconnect/reset before headers. reset reason: overflow
```

O **`x-envoy-overloaded: true`** diz "eu nem tentei". No [log de acesso](/conceitos/response-flags) a marca é a mesma, `UO`.

## Três estados que não existem aqui

Em livros, o circuit breaker abre, espera e testa ("fechado, aberto, meio aberto"). No Istio, o papel é dividido entre duas regras:

```ramos
O que o Istio usa?
Muita gente ao mesmo tempo -> connectionPool recusa o excesso, e volta sozinho quando sobra lugar
Uma cópia que só dá erro -> outlierDetection a tira do rodízio por um tempo
```

A segunda está em [tirar cópias doentes](/conceitos/outlier-detection). As duas costumam andar juntas.

## Cada proxy tem o seu disjuntor

O limite vale **por proxy que chama**. Com `maxConnections: 100` e vinte cópias do site, o serviço pode receber 2.000. Ao pôr mais cópias de quem chama, refaça a conta.

> [!nao] Limite copiado de um tutorial
>
> Os números deste artigo derrubariam um serviço de verdade. Meça quantas chamadas simultâneas existem no pico e comece com o dobro. Depois abaixe, olhando o contador de recusas.

> [!atencao] Escuro é melhor que incêndio
>
> O 503 do disjuntor é uma defesa funcionando. Trate-o no programa: mostre um dado antigo, esconda um pedaço da página, peça para voltar em um minuto.
