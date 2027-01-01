> [!definicao]
>
> O **log de acesso** é o diário do proxy: uma linha por pedido, com hora, caminho, resposta e duração. É o lugar onde se descobre **o que aconteceu com aquele pedido**.

> [!analogia] O livro do porteiro
>
> O porteiro da noite anota: "2h14, entregador, apto 51, **não atendeu**, foi embora 2h16". Parece bobagem até o dia em que alguém pergunta "a comida nunca chegou?". O livro responde em dez segundos, porque foi escrito na hora.

```animacao
livro-do-porteiro-istio
```

## Ligar

```yaml log.yaml
apiVersion: telemetry.istio.io/v1
kind: Telemetry
metadata:
  name: log-de-acesso
  namespace: istio-system      # o mesh inteiro
spec:
  accessLogging:
    - providers: [{ name: envoy }]
```

```bash
kubectl apply -f log.yaml
```

O provedor `envoy` já existe em toda instalação. Vale em segundos, sem reiniciar pod.

## Uma linha, em pedaços

```bash
kubectl exec deploy/site -- curl -s -o /dev/null pedidos/status/418
kubectl logs deploy/site -c istio-proxy | tail -1
```

```text a linha inteira, quebrada para caber
[2026-12-31T21:56:21.543Z] "GET /status/418 HTTP/1.1" 418 - via_upstream - "-" 0 13 6 6 "-" 
"curl/8.16.0" "5372319e-b360-40a9-bfbf-40ebad1fc267" "pedidos" "10.244.0.244:8080" 
outbound|80||pedidos.default.svc.cluster.local 10.244.0.241:59794 10.96.183.167:80 
10.244.0.241:36966 - default
```

| Pedaço | Quer dizer |
| --- | --- |
| `"GET /status/418 HTTP/1.1"` | O que foi pedido |
| `418` | A resposta |
| `-` logo depois | [response flags](/conceitos/response-flags): vazio, nada de estranho |
| `via_upstream` | **Quem** decidiu a resposta: o serviço, e não o proxy |
| `0 0 1 0` ou parecido | Bytes que foram, bytes que voltaram, duração total e tempo no destino, em ms |
| `"curl/8.16.0"` | O programa que pediu |
| O número comprido | `x-request-id`: a chave para achar o mesmo pedido em outros logs |
| `"pedidos"` | O endereço que o cliente usou |
| `"10.244...:8080"` | A **cópia** que atendeu |
| `outbound\|80\|\|pedidos...` | O destino, na língua do Envoy: `outbound` é saindo |

## Os dois diários

O proxy do `pedidos` escreveu a versão dele:

```bash
ID=$(kubectl logs deploy/site -c istio-proxy | tail -1 | grep -oE '[0-9a-f]{8}-[0-9a-f-]{27}')
kubectl logs deploy/pedidos -c istio-proxy | grep $ID
```

```text o mesmo pedido, visto de quem atendeu
[2026-12-31T21:56:21.545Z] "GET /status/418 HTTP/1.1" 418 - via_upstream - "-" 0 13 1 1 "-" 
"curl/8.16.0" "5372319e-b360-40a9-bfbf-40ebad1fc267" "pedidos" "10.244.0.244:8080" 
inbound|8080|| 127.0.0.6:58126 10.244.0.244:8080 10.244.0.241:59794 
outbound_.80_._.pedidos.default.svc.cluster.local default
```

Aqui o destino é `inbound|8080||`: entrando. O mesmo `x-request-id` nas duas linhas prova que é o **mesmo** pedido.

```ramos
Em que diário a linha aparece?
Nos dois -> o pedido chegou; veja o código e o tempo
Só no de quem chama -> não chegou: rota, rede ou mTLS
Em nenhum -> não passou pelo proxy, ou o log está desligado
```

## Quem disse não?

O campo dos detalhes separa duas histórias que têm o mesmo código:

```text pedaços de detalhes e o que contam
via_upstream              o serviço respondeu isso
route_not_found           o proxy não achou rota
no_healthy_upstream       não havia cópia de pé
upstream_response_timeout o prazo acabou
rbac_access_denied_...    uma regra de permissão barrou
fault_filter_abort        um erro injetado de propósito
```

`503 via_upstream`: o **programa** disse 503. `503 UH no_healthy_upstream`: o **proxy** disse, porque não havia para quem mandar. O conserto é outro.

## No ambient

O ztunnel escreve uma linha por **conexão**, já de fábrica: `kubectl logs ds/ztunnel -n istio-system`. A linha por pedido vem do waypoint, com o mesmo Telemetry.

> [!nao] Mandar o log para o time como "está dando 503"
>
> Só o código não ajuda. Copie a linha **inteira**: os três pedaços depois do código e o destino costumam já conter a resposta.

> [!atencao] Leia da esquerda para o motivo
>
> Pedido, código, flags, detalhes, tempos, destino. Compare os dois lados pelo `x-request-id`, e procure `via_upstream` para saber quem falou.
