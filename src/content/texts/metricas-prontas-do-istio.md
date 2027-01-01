> [!definicao]
>
> Todo pedido do mesh passa por um proxy, e o proxy **conta**. As métricas padrão do Istio dizem quantos pedidos houve, quanto demoraram, de quem para quem e com que resposta. O programa não precisa saber de nada.

> [!analogia] A catraca do ônibus
>
> O motorista não conta passageiros: a **catraca** faz isso. Ela sabe quantos entraram, a que horas, com que tipo de cartão. E há uma catraca na entrada e outra na saída, então a mesma pessoa aparece **duas vezes**. Somar as duas dá uma cidade que não existe.

```animacao
catraca-do-onibus-istio
```

## Oito métricas

| Métrica | Conta |
| --- | --- |
| `istio_requests_total` | Pedidos HTTP e gRPC |
| `istio_request_duration_milliseconds` | Quanto demoraram |
| `istio_request_bytes` e `istio_response_bytes` | O tamanho da ida e da volta |
| `istio_tcp_connections_opened_total` e `_closed_total` | Conexões TCP abertas e fechadas |
| `istio_tcp_sent_bytes_total` e `_received_bytes_total` | Bytes em TCP |

Para gRPC há mais duas, com o número de mensagens.

## Veja uma nascer

Três pedidos bons e dois com erro:

```bash
kubectl exec deploy/site -- sh -c '
  for i in 1 2 3; do curl -s -o /dev/null pedidos/get; done
  for i in 1 2;   do curl -s -o /dev/null pedidos/status/404; done'

kubectl exec deploy/pedidos -c istio-proxy -- \
  pilot-agent request GET stats/prometheus | grep '^istio_requests_total'
```

```text uma das linhas, quebrada para caber
istio_requests_total{
  reporter="destination",
  source_workload="site",
  source_canonical_service="site",
  source_canonical_revision="v1",
  source_workload_namespace="default",
  source_principal="spiffe://cluster.local/ns/default/sa/site",
  source_app="site",
  source_version="v1",
  source_cluster="Kubernetes",
  destination_workload="pedidos",
  destination_workload_namespace="default",
  destination_principal="spiffe://cluster.local/ns/default/sa/pedidos",
  destination_app="pedidos",
  destination_version="v1",
  destination_service="pedidos.default.svc.cluster.local",
  destination_canonical_service="pedidos",
  destination_canonical_revision="v1",
  destination_service_name="pedidos",
  destination_service_namespace="default",
  destination_cluster="Kubernetes",
  request_protocol="http",
  response_code="404",
  grpc_response_status="",
  response_flags="-",
  connection_security_policy="mutual_tls"
} 2
```

O número do fim é a conta. Tudo o que está entre chaves são **rótulos**: a ficha do pedido. Só esta linha já responde quem chamou (`source_workload`), quem respondeu (`destination_workload`), com que versão, com que código e se havia mTLS.

## Os dois lados contam

`reporter="destination"` é o proxy de quem **recebeu**. O proxy do `site` também contou, como `reporter="source"`:

```bash
for quem in site pedidos; do
  echo "== $quem"
  kubectl exec deploy/$quem -c istio-proxy -- pilot-agent request GET stats/prometheus |
    grep '^istio_requests_total' | grep -oE 'reporter="[a-z]+"|response_code="[0-9]+"|} [0-9]+' | paste -sd' \n'
done
```

```text saída
== site
reporter="source" response_code="200" } 3
reporter="source" response_code="404" } 2
== pedidos
reporter="destination" response_code="200" } 3
reporter="destination" response_code="404" } 2
```

```ramos
Qual dos dois usar?
Quero saber o que o SERVIÇO fez -> destination
Quero saber o que o CLIENTE sentiu -> source: ele vê também o pedido que não chegou
Quero somar tudo -> escolha UM; somar os dois conta em dobro
```

Quando a rede falha no meio do caminho, só o `source` sabe. É por isso que os erros `503` sem resposta aparecem dele, com o motivo em [`response_flags`](/conceitos/response-flags).

## Duração é um histograma

A duração não guarda cada tempo. Ela guarda **gavetas**: quantos pedidos levaram até 1 ms, até 5 ms, até 10 ms e assim por diante. Mandamos mais alguns pedidos, uns rápidos, uns de 30 ms e um de 300 ms:

```bash
kubectl exec deploy/pedidos -c istio-proxy -- pilot-agent request GET stats/prometheus |
  grep '^istio_request_duration_milliseconds_bucket' | grep 'response_code="200"' | grep -oE 'le="[^"]+"} [0-9]+'
```

```text saída
le="0.5"} 8
le="1"} 8
le="5"} 8
le="10"} 8
le="25"} 8
le="50"} 11
le="100"} 11
le="250"} 11
le="500"} 12
```

Cada gaveta **inclui as menores**. A de 50 ms já tem os rápidos e os de 30 ms; só a de 500 ms tem todos.

Com as gavetas dá para calcular "95% levaram menos de quanto?", mesmo somando várias cópias. É a conta do [próximo artigo](/conceitos/sinais-de-ouro-no-mesh).

## No modo ambient

O ztunnel conta só **TCP**: conexões e bytes. As métricas de pedido HTTP voltam quando o serviço tem um [waypoint](/conceitos/waypoint), e o `reporter` vira `waypoint`.

> [!nao] Somar sem olhar o reporter
>
> `sum(rate(istio_requests_total[5m]))` parece o total do mesh e é quase o **dobro** dele. Ponha `reporter="destination"` (ou `source`) em toda pergunta.

> [!atencao] O proxy é a catraca
>
> Pedidos, duração e tamanho, sem mexer no programa. Os rótulos dizem de quem para quem. Os dois lados contam, e você escolhe um.
