> [!definicao]
>
> O **coletor** é um programa entre os seus serviços e as ferramentas. Ele recebe, transforma e encaminha. A **amostragem pela cauda** acontece nele: em vez de sortear na entrada, ele espera a história terminar e guarda **as que valem a pena**.

> [!analogia] O fotógrafo do casamento
>
> Ele tira duas mil fotos e entrega duzentas. Se escolhesse antes de apertar o botão, perderia o tombo do padrinho. Ele fotografa tudo, **olha depois**, guarda todas as que têm algo de especial e mais algumas das comuns, para lembrar como foi a festa.

```animacao
fotos-do-casamento-opentelemetry
```

## A configuração inteira

```yaml coletor/coletor.yaml
receivers:
  otlp: { protocols: { http: { endpoint: 0.0.0.0:4318 } } }

processors:
  memory_limiter: { check_interval: 1s, limit_mib: 400, spike_limit_mib: 100 }
  # O cliente vira um código, e os endereços de rede somem. Quem tem a lista de e-mails refaz a conta: não é segredo.
  attributes/privacidade:
    actions:
      - { key: enduser.id, action: hash }
      - { key: client.address, action: delete }
      - { key: network.peer.address, action: delete }
  tail_sampling:
    decision_wait: 10s # espera o rastro juntar os pedaços
    num_traces: 50000
    decision_cache: { sampled_cache_size: 100000, non_sampled_cache_size: 100000 } # para os atrasados
    policies:
      - { name: com-erro, type: status_code, status_code: { status_codes: [ERROR] } }
      - { name: demorado, type: latency, latency: { threshold_ms: 400 } }
      - { name: sonda, type: boolean_attribute, boolean_attribute: { key: floricultura.sonda, value: true } }
      - { name: um-pouco-do-normal, type: probabilistic, probabilistic: { sampling_percentage: 5 } }
  batch: { timeout: 1s }

connectors:
  forward: {}
  span_metrics: # conta TODOS os trechos, antes do sorteio
    namespace: rastro
    histogram: { explicit: { buckets: [10ms, 25ms, 50ms, 100ms, 200ms, 300ms, 500ms, 1s, 2s, 5s] } }
    exemplars: { enabled: true }
    metrics_flush_interval: 5s

exporters:
  otlp_grpc/tempo: { endpoint: tempo:4317, tls: { insecure: true } }
  otlp_http/prometheus: { endpoint: http://prometheus:9090/api/v1/otlp }
  otlp_http/loki: { endpoint: http://loki:3100/otlp }

service:
  telemetry:
    metrics: { readers: [{ pull: { exporter: { prometheus: { host: 0.0.0.0, port: 8888 } } } }] }
  pipelines:
    traces/entrada: { receivers: [otlp], processors: [memory_limiter, attributes/privacidade], exporters: [span_metrics, forward] }
    traces/guardar: { receivers: [forward], processors: [tail_sampling, batch], exporters: [otlp_grpc/tempo] }
    metrics: { receivers: [otlp, span_metrics], processors: [memory_limiter, batch], exporters: [otlp_http/prometheus] }
    logs: { receivers: [otlp], processors: [memory_limiter, batch], exporters: [otlp_http/loki] }
```

O desenho do rastro tem duas metades, ligadas pelo `forward`:

**Dois caminhos para o mesmo trecho**

```fluxo
entrada: todos os trechos dos seis serviços
privacidade: o e-mail vira código
contagem: span_metrics soma todos
espera: dez segundos por história
veredito: erro, lentidão, teste ou sorte
Tempo: só o que ficou
```

## Contar antes de jogar fora

Se `span_metrics` ficasse depois do sorteio, o gráfico mostraria um serviço cheio de erros: todos os erros ficam, e quase nenhum acerto. **Conte tudo, guarde pouco.**

## Os atrasados

A montagem parou por meia hora, e os trechos dela chegam depois do veredito. O coletor ainda lembra?

Enquanto a história está na memória dele, sim. `num_traces` diz quantas cabem. Depois, vale a `decision_cache`, que guarda só o número e a decisão. Testamos com a memória reduzida para 200 histórias, dez pedidos parados na fila e mil passando na frente:

| | Pedidos inteiros no Tempo |
| --- | --- |
| Com `decision_cache` | 10 de 10 |
| Sem ela | **0 de 10** |

Sem a lista, o resto do pedido é tratado como história nova. E ele não tem erro, nem demora, nem a marca de teste.

## O e-mail do cliente

O balcão manda `enduser.id` com o e-mail. O coletor grava isto no lugar:

```text
enduser.id = 840d9902bc6853e59cd9585cd0ecb3eecb909fa62434c2a20babc05db3317e23
```

Dá para achar todos os pedidos da mesma pessoa sem saber quem ela é. Só que quem tiver uma lista de e-mails calcula o mesmo código e compara. **Se você não precisa do dado, use `delete`.** E o melhor lugar para não vazar é o serviço que não manda.

## Onde os dados descansam

```yaml coletor/tempo.yaml
server: { http_listen_port: 3200 }
distributor: { receivers: { otlp: { protocols: { grpc: { endpoint: 0.0.0.0:4317 } } } } }
ingester: { max_block_duration: 5m }
compactor: { compaction: { block_retention: 168h } }
storage:
  trace: { backend: local, local: { path: /var/tempo/blocos }, wal: { path: /var/tempo/wal } }
usage_report: { reporting_enabled: false }
```

```yaml coletor/prometheus.yaml
global: { scrape_interval: 15s }
storage: { tsdb: { out_of_order_time_window: 10m } }
scrape_configs:
  - job_name: coletor
    static_configs: [{ targets: [coletor:8888] }]
```

O Prometheus recebe as métricas pelo mesmo protocolo, com `--web.enable-otlp-receiver`, e só vai buscar as contas do próprio coletor. O Loki roda com a configuração de fábrica.

> [!nao] Dois coletores e uma cauda
>
> Com dois coletores atrás de um balanceador comum, metade dos trechos de um pedido cai em cada um, e os dois decidem com meia história. É preciso uma camada antes, com o exportador `load_balancing`, que manda **a mesma história sempre ao mesmo** coletor.

> [!atencao] Se o coletor cair
>
> Paramos o coletor e fizemos 200 pedidos: os 200 foram atendidos. Os trechos esperam na memória de cada serviço, e o excesso é jogado fora. Você perde a história, e não a venda. Confira essa promessa no seu sistema antes de precisar dela.
