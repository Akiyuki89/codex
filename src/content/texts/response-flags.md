> [!definicao]
>
> As **response flags** são letras que o Envoy põe no log quando **ele** teve parte na resposta. `UH`, `UT`, `NR`: cada par é uma causa. Se há só um traço, ele apenas repassou a resposta que recebeu.

> [!analogia] A devolução dos Correios
>
> A carta volta com um carimbo: "mudou-se", "endereço insuficiente", "recusado", "não procurado". Em todos os casos ela **não chegou**. O carimbo diz se o conserto é achar o novo endereço, escrever melhor ou ligar para a pessoa.

```animacao
carimbo-de-devolucao-istio
```

## Provocar cinco delas

Preparamos cinco defeitos e um cliente apressado: um serviço sem cópias, um com a porta errada, uma rota que não existe, um prazo de um segundo e um erro injetado.

```bash
kubectl exec deploy/site -- sh -c '
  curl -s -o /dev/null vazio/          # nenhum pod atrás do Service
  curl -s -o /dev/null porta-errada/   # o pod existe, a porta não
  curl -s -o /dev/null pedidos/outro   # nenhuma rota combina
  curl -s -o /dev/null pedidos/delay/3 # passa do prazo
  curl -s -o /dev/null pedidos/falha   # erro injetado
  curl -s -m 0.5 frete/ ; curl -s -m 0.3 -o /dev/null pedidos/delay/0.9'  # o cliente desiste
```

```bash
kubectl logs deploy/site -c istio-proxy | grep HTTP/1.1 | cut -d' ' -f3,5-7
```

```text caminho, código, flags e detalhes
/           503  UH  no_healthy_upstream
/           503  -   via_upstream
/outro      404  NR  route_not_found
/delay/3    504  UT  response_timeout
/falha      503  FI  fault_filter_abort
/delay/0.9  0    DC  downstream_remote_disconnect
```

O `503` aparece várias vezes, e cada um pede um conserto diferente.

A segunda linha, a da **porta errada**, é traiçoeira: um traço no lugar da flag. Para o proxy de quem **chamou**, a conversa foi normal: ele falou com o outro proxy e recebeu um 503 pronto. Quem sabe o motivo é o proxy do **destino**:

```bash
kubectl logs deploy/pedidos -c istio-proxy | grep porta-errada
```

```text a mesma chamada, no log de quem recebeu
503 URX,UF
upstream_reset_before_response_started{remote_connection_failure|delayed_connect_error:_Connection_refused}
```

`UF`: a conexão com o programa nem abriu, porque ninguém escuta naquela porta. O `URX` ao lado diz que o proxy ainda tentou de novo, até o limite. Com um traço e um 5xx, olhe sempre os **dois** logs.

## O significado

| Flag | Causa | Primeiro lugar para olhar |
| --- | --- | --- |
| `UH` | Nenhuma cópia saudável | `kubectl get endpointslices` |
| `UF` | A conexão nem abriu | Porta do Service, mTLS dos dois lados |
| `NR` | Nenhuma rota combinou | [VirtualService](/conceitos/virtualservice) ou HTTPRoute |
| `UT` | O prazo acabou | [Prazo](/conceitos/prazo-no-istio) e lentidão do destino |
| `FI` | Erro injetado | Uma regra de ensaio esquecida |
| `DC` | Quem chamou desistiu | O prazo do **cliente** |
| `UO` | Limite do circuit breaker | [Limites](/conceitos/limite-de-conexoes-e-filas-no-istio) |
| `UC` | A conexão caiu no meio | O programa reiniciou, ou fecha conexões ociosas |
| `URX` | Tentou o máximo de vezes | A causa de cada tentativa |
| `UAEX` | O serviço de autorização barrou | [OPA](/conceitos/opa-com-istio) ou OAuth2 Proxy |

A lista inteira está em [Tabela das response flags](/conceitos/tabela-das-response-flags).

## Como lembrar

**U** (*upstream*) é o rio **acima**, de onde a resposta vem: o destino. **D** (*downstream*) é quem pediu. A segunda letra diz o que houve: `H` de *healthy*, `F` de *failure*, `T` de *timeout*, `O` de *overflow*.

```ramos
Há flag no log?
Traço, com 5xx -> olhe o log do proxy do destino: se lá também for traço, foi o PROGRAMA
Começa com U -> o caminho até o destino, ou o destino
NR -> a sua configuração de rota
DC -> o cliente, que não esperou
```

## A flag na métrica

Ela também é um rótulo do `istio_requests_total`. Assim dá para ver a proporção em um gráfico, sem abrir log nenhum:

```bash
kubectl exec deploy/site -c istio-proxy -- pilot-agent request GET stats/prometheus |
  grep '^istio_requests_total' |
  grep -oE '(destination_service_name|response_code|response_flags)="[^"]*"|} [0-9]+' | paste -sd'   \n'
```

```text saída
1  destination_service_name="pedidos" response_code="0" response_flags="DC"
1  destination_service_name="pedidos" response_code="404" response_flags="NR"
1  destination_service_name="pedidos" response_code="503" response_flags="FI"
1  destination_service_name="pedidos" response_code="504" response_flags="UT"
1  destination_service_name="porta-errada" response_code="503" response_flags="-"
1  destination_service_name="vazio" response_code="503" response_flags="UH"
```

> [!nao] Tratar todo 503 como "serviço fora do ar"
>
> Reiniciar o `pedidos` não cura `NR` nem `UF`. Antes de mexer no serviço, leia as duas letras: metade das vezes o problema está na regra, e não no programa.

> [!atencao] Leia o carimbo
>
> Traço dos dois lados: foi o programa. U: destino ou caminho. D: quem chamou. NR: rota. Duas letras economizam a primeira meia hora da investigação.
