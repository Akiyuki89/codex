> [!definicao]
>
> O **Envoy** é um proxy de código aberto, criado na Lyft e escrito em C++. No Istio, é ele quem lê o HTTP, escolhe o destino, tenta de novo, conta e protege. No pod, a caixa dele se chama **istio-proxy**.

> [!analogia] O porteiro que lê bilhetes na hora
>
> A maioria dos porteiros recebe um **manual impresso**; mudou a regra, é preciso imprimir outro e trocar o turno. Este tem um **rádio**: a administração fala, ele passa a cumprir no instante seguinte, com o portão aberto.

```animacao
porteiro-com-radio-istio
```

## O que o tornou a escolha

- **Muda sem reiniciar.** As regras chegam pela rede, por um conjunto de canais chamado [xDS](/conceitos/xds).
- **Entende HTTP/1.1, HTTP/2, HTTP/3 e gRPC**, e traduz de um para o outro.
- **Mede tudo**: são centenas de contadores por proxy.
- **Aceita extensões** em Lua e WebAssembly.

## Ele deixa marcas

Peça os cabeçalhos da resposta de `pedidos`:

```bash
kubectl exec deploy/site -- curl -sI pedidos/get
```

```text saída
HTTP/1.1 200 OK
access-control-allow-credentials: true
access-control-allow-origin: *
content-type: application/json; charset=utf-8
date: Thu, 31 Dec 2026 18:32:10 GMT
x-envoy-upstream-service-time: 4
server: envoy
transfer-encoding: chunked
```

Duas linhas não vieram do programa:

- **`server: envoy`**: a resposta passou por ele.
- **`x-envoy-upstream-service-time`**: quantos milissegundos o destino levou.

E o programa do outro lado também recebeu coisas que o site não mandou:

```bash
kubectl exec deploy/site -- curl -s pedidos/headers |
  jq -r '.headers | to_entries[] | "\(.key): \(.value[0])"' | cut -c1-120
```

```text saída
Accept: */*
Host: pedidos
User-Agent: curl/8.16.0
X-Envoy-Attempt-Count: 1
X-Forwarded-Client-Cert: By=spiffe://cluster.local/ns/default/sa/pedidos;Hash=…
X-Forwarded-Proto: http
X-Request-Id: 85c09142-d505-4afb-9886-1858d766eeac
```

| Cabeçalho | Quem usa |
| --- | --- |
| `X-Request-Id` | Você, para achar o mesmo pedido em vários registros |
| `X-Envoy-Attempt-Count` | O destino, para saber se é uma nova tentativa |
| `X-Forwarded-Client-Cert` | O destino, para saber quem chamou |

Com os [rastros](/conceitos/tracing-no-mesh) ligados, aparece também o `Traceparent`.

## Fale com ele

O Envoy tem uma janelinha de administração, aberta só dentro do pod:

```bash
kubectl exec deploy/site -c istio-proxy -- pilot-agent request GET server_info |
  jq '{version, state, uptime_current_epoch}'
```

```text saída
{
  "version": "71d572ccfefdce11148a097b1e52c62cca436d64/1.40.3-dev/Clean/RELEASE/BoringSSL",
  "state": "LIVE",
  "uptime_current_epoch": "44s"
}
```

O `pilot-agent` é o ajudante que mora na mesma caixa: ele inicia o Envoy, cuida do documento dele e conversa com o istiod.

```arvore
pod-do-site/
├── site            # o seu programa
└── istio-proxy     # a caixa do proxy
    ├── pilot-agent # liga, busca o documento, confere a saúde
    └── envoy       # carrega as mensagens
```

## Onde ele aparece

```ramos
Que Envoy é este?
Ao lado de um programa -> Sidecar
Sozinho, na entrada ou na saída do cluster -> Gateway
Sozinho, na frente de um namespace no ambient -> Waypoint
```

O programa é o mesmo nos três. Muda o papel.

> [!nao] Editar o Envoy na mão
>
> Não há arquivo para editar: na próxima mensagem do istiod, a sua mudança some. Quem manda é a regra no Kubernetes. Para o que não tem regra pronta, existe o [EnvoyFilter](/conceitos/envoyfilter), com muito cuidado.

> [!atencao] Porteiro com rádio
>
> O Envoy carrega as mensagens e muda de regra sem fechar o portão. O cabeçalho `server: envoy` e o tempo em milissegundos são a assinatura dele em cada resposta.
