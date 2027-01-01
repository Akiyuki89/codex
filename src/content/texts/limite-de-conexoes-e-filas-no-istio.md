> [!definicao]
>
> O **`connectionPool`** é a parte do `DestinationRule` que diz quantas conexões abrir, quantas chamadas aceitar ao mesmo tempo e quantas deixar na fila. É com ele que se monta um [circuit breaker](/conceitos/circuit-breaker-no-istio).

> [!analogia] As mesas do restaurante
>
> Dez **mesas**. Quando enchem, até quatro pessoas esperam no **banquinho** da entrada. O quinto ouve "hoje não dá" e procura outro lugar. Sem o banquinho com tamanho certo, a fila dobra a esquina, ninguém janta, e a cozinha se perde.

```animacao
mesas-do-restaurante-istio
```

## Os botões

| Campo | O que limita | Sem regra |
| --- | --- | --- |
| `tcp.maxConnections` | Conexões abertas (as mesas) | sem limite na prática |
| `tcp.connectTimeout` | Espera para abrir uma conexão | 10 segundos |
| `http.http1MaxPendingRequests` | Quem espera por uma conexão (o banquinho) | sem limite na prática |
| `http.http2MaxRequests` | Chamadas em andamento, de qualquer tipo | sem limite na prática |
| `http.maxRequestsPerConnection` | Chamadas antes de trocar de conexão | sem limite |
| `http.maxRetries` | Repetições em andamento | sem limite na prática |
| `http.idleTimeout` | Conexão parada antes de fechar | 1 hora |

Veja o que o proxy usa quando ninguém escreveu nada:

```bash
istioctl proxy-config clusters deploy/site --fqdn pedidos.default.svc.cluster.local -o json \
  | jq '.[0] | {connectTimeout, limites: .circuitBreakers.thresholds[0]}'
```

```text saída
{
  "connectTimeout": "10s",
  "limites": {
    "maxConnections": 4294967295,
    "maxPendingRequests": 4294967295,
    "maxRequests": 4294967295,
    "maxRetries": 4294967295
  }
}
```

O número `4294967295` é o maior que cabe no campo. Quer dizer "sem limite".

## HTTP/1.1 e HTTP/2 contam diferente

```ramos
Qual protocolo chega ao serviço?
HTTP/1.1 -> uma chamada por conexão; mande em maxConnections e http1MaxPendingRequests
HTTP/2 e gRPC -> centenas por conexão; mande em http2MaxRequests
```

Por isso, `maxConnections: 1` quase para um serviço em HTTP/1.1 e mal incomoda um em gRPC.

## A conta

Existe uma fórmula velha e muito útil, a **lei de Little**: chamadas ao mesmo tempo = chamadas por segundo × demora em segundos.

```js mesas.mjs
const casos = [
  ["dia comum", 200, 0.05],
  ["promoção", 800, 0.05],
  ["banco lento", 200, 1.5],
];
for (const [nome, porSegundo, demora] of casos)
  console.log(nome.padEnd(12), porSegundo, "por s ×", demora, "s =", Math.ceil(porSegundo * demora), "ao mesmo tempo");
```

O resultado:

```text saída
dia comum    200 por s × 0.05 s = 10 ao mesmo tempo
promoção     800 por s × 0.05 s = 40 ao mesmo tempo
banco lento  200 por s × 1.5 s = 300 ao mesmo tempo
```

Olhe a terceira linha. As pessoas são as mesmas do dia comum, e a **demora** multiplicou as mesas por trinta. É esse salto que o limite segura. Para este serviço, algo como 80 conexões cobre a promoção com folga e corta o desastre.

Divida o total pelo número de cópias de **quem chama**: cada proxy conta sozinho.

## A fila em ação

Quatro mesas e filas de tamanhos diferentes, com 12 chamadas ao mesmo tempo:

```yaml mesas.yaml
apiVersion: networking.istio.io/v1
kind: DestinationRule
metadata:
  name: pedidos
spec:
  host: pedidos
  trafficPolicy:
    connectionPool:
      tcp: { maxConnections: 4 }
      http: { http1MaxPendingRequests: FILA }
```

```text três tamanhos de fila
fila 1:  recusadas 65%   as atendidas mais lentas (p99) 404 ms
fila 4:  recusadas 35%   as atendidas mais lentas (p99) 607 ms
fila 100:  recusadas 0%   as atendidas mais lentas (p99) 809 ms
```

Fila grande recusa menos, e em troca todo mundo espera mais. Fila pequena recusa na hora. Não existe resposta grátis: escolha entre **"não"** e **"demora"**.

## Por onde começar

**Um ajuste por vez**

```fluxo
Meça as chamadas simultâneas no pico, pela métrica do Istio
Ponha o limite no dobro disso
Deixe a fila em até um décimo do limite
Observe o contador de recusas por uma semana
Aperte aos poucos
```

> [!nao] Pensar que o limite é por segundo
>
> `http2MaxRequests: 100` permite mil por segundo, se cada uma durar um décimo. Para limitar por tempo, o assunto é outro: [limite de pedidos](/conceitos/limite-de-pedidos-local-no-istio).

> [!atencao] Demora enche o salão
>
> O que lota um serviço quase nunca é gente a mais. É gente que não vai embora. Limite as mesas, encurte o banquinho e ponha um [prazo](/conceitos/prazo-no-istio) no jantar.
