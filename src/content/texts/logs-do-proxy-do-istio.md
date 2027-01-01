> [!definicao]
>
> O sidecar escreve seus registros na saída do contêiner **istio-proxy**. Ali há avisos do **pilot-agent** (nascimento, certificados), avisos do **Envoy** (conexões, configuração) e, se ligado, o **log de acesso**.

> [!analogia] O volume de cada canal do rádio
>
> Na mesa de som há um botão para cada microfone. Você não aumenta **tudo** para ouvir a flauta: aumenta a flauta. E, quando acaba, baixa de novo, porque o chiado enche a sala.

```animacao
mesa-de-som-istio
```

## Quem escreveu esta linha?

```bash
kubectl logs deploy/site -c istio-proxy | head -40
```

```text algumas linhas do nascimento, com cortes
hora	info	Starting proxy agent
hora	info	Envoy command: [-c etc/istio/proxy/envoy-rev.json --drain-time-s 45 --drain-strategy immediate --local-address-ip-version v4 --file-flush-in
hora	info	cache	generated new workload certificate	resourceName=default latency=38.273451ms ttl=23h59m59.688585866s
hora	info	cache	Root cert has changed, start rotating root cert
hora	info	cache	returned workload trust anchor from cache	ttl=23h59m59.68847319s
hora	info	ads	ADS: new connection for node:1
hora	info	cache	returned workload certificate from cache	ttl=23h59m59.614517516s
hora	info	ads	ADS: new connection for node:2
```

| Pedaço | É de quem |
| --- | --- |
| `info  xdsproxy`, `info  cache` | pilot-agent |
| `info  Envoy proxy is ready` | pilot-agent: a frase que você quer ver |
| `envoy config`, `envoy main` | Envoy |
| `[2026-...] "GET /...` | Log de acesso |

Falta a frase `Envoy proxy is ready`? O proxy não terminou de nascer. O assunto continua em [Pod que não fica pronto](/conceitos/pod-que-nao-fica-pronto-no-istio).

O pod reiniciou? O diário do anterior ainda existe, com `--previous`.

## Aumentar um microfone só

O Envoy tem dezenas de assuntos. Veja os níveis:

```bash
istioctl proxy-config log deploy/pedidos | head -8
```

```text saída
pedidos-764566cbc-pq857.default:
active loggers:
  a2a: warning
  admin: warning
  ai_protocol_manager: warning
  alternate_protocols_cache: warning
  aws: warning
  assert: warning
```

Aumente o que interessa e repita o pedido:

```bash
istioctl proxy-config log deploy/pedidos --level http:debug,rbac:debug
kubectl exec deploy/site -- curl -s -o /dev/null pedidos/get
kubectl logs deploy/pedidos -c istio-proxy --since=5s
```

```text um pedido, com o assunto http em debug (com cortes)
hora	debug	envoy http external/envoy+/source/common/http/conn_manager_impl.cc:2253	[Tags: "ConnectionId":"9","StreamId":"4315155613135653654
':status', '200'
hora	debug	envoy http external/envoy+/source/common/http/conn_manager_impl.cc:2389	[Tags: "ConnectionId":"9","StreamId":"4315155613135653654
hora	debug	envoy http external/envoy+/source/common/http/conn_manager_impl.cc:506	[Tags: "ConnectionId":"10"] new stream	thread=18
hora	debug	envoy http external/envoy+/source/common/http/conn_manager_impl.cc:1560	[Tags: "ConnectionId":"10","StreamId":"654510452128698656
':authority', 'localhost:42237'
':path', '/logging?rbac=debug'
':method', 'POST'
hora	debug	envoy http external/envoy+/source/common/http/conn_manager_impl.cc:1543	[Tags: "ConnectionId":"10","StreamId":"654510452128698656
hora	debug	envoy http external/envoy+/source/common/http/conn_manager_impl.cc:2253	[Tags: "ConnectionId":"10","StreamId":"654510452128698656
':status', '200'
hora	debug	envoy http external/envoy+/source/common/http/conn_manager_impl.cc:2389	[Tags: "ConnectionId":"10","StreamId":"654510452128698656
hora	debug	envoy http external/envoy+/source/common/http/conn_manager_impl.cc:506	[Tags: "ConnectionId":"11"] new stream	thread=24
hora	debug	envoy http external/envoy+/source/common/http/conn_manager_impl.cc:1560	[Tags: "ConnectionId":"11","StreamId":"123278626766467909
```

| Assunto | Quando aumentar |
| --- | --- |
| `rbac` | 403, para saber que regra barrou |
| `jwt` | 401 |
| `connection`, `client` | Conexão que cai |
| `router`, `http` | Rota estranha, cabeçalho perdido |
| `ext_authz` | Autorização externa |
| `dns` | Nome que não resolve |

Terminou? Volte ao normal:

```bash
istioctl proxy-config log deploy/pedidos --reset
```

O nível não sobrevive ao reinício do pod, e não vale para as outras cópias.

## O diário do istiod

Regra que não chegou é assunto dele:

```bash
kubectl logs deploy/istiod -n istio-system --since=5m | grep -E 'warn|error'
istioctl admin log --level ads:debug          # mais detalhe, também ao vivo
```

E no modo ambient, o do ztunnel: `kubectl logs ds/ztunnel -n istio-system`, com os níveis em `istioctl ztunnel-config log`.

```ramos
Em que diário procurar?
O programa respondeu erro -> no do programa: kubectl logs POD, sem -c
O proxy respondeu erro -> no istio-proxy
A regra não chegou -> no istiod
O pod nem nasceu -> kubectl describe pod: ainda não há diário
```

> [!nao] Deixar tudo em debug "por uns dias"
>
> `--level debug`, sem assunto, liga todos. Um proxy movimentado escreve centenas de megabytes por hora, o disco da máquina enche e pods **de outros** são expulsos. Um assunto, um pod, dez minutos.

> [!atencao] Um microfone de cada vez
>
> Ache `Envoy proxy is ready` para saber se nasceu. Aumente só o assunto da falha com `proxy-config log --level`, repita o pedido e dê `--reset`.
