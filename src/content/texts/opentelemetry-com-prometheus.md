> [!definicao]
>
> O **OpenTelemetry** (OTel) é um padrão aberto para **medir** programas: métricas, logs e traces, com as mesmas bibliotecas em todas as linguagens. Ele não guarda nada. O **Prometheus** guarda as métricas, e pode recebê-las dele pelo protocolo **OTLP**.

> [!analogia] A tomada padrão
>
> O aparelho não sabe de que usina vem a energia. Ele só precisa de uma **tomada no padrão**. Trocou a companhia de luz, o abajur continua funcionando. O OpenTelemetry é o padrão da tomada, e o Prometheus é uma das usinas do outro lado.

```animacao
tomada-padrao
```

## Duas direções

- Na biblioteca do **Prometheus**, o programa abre uma página `/metrics`, e o servidor **vem buscar**.
- No **OpenTelemetry**, o programa **envia** de tempos em tempos.

Os dois convivem no mesmo servidor.

## Ligar o recebimento

```bash
prometheus --config.file=prometheus.yml --web.enable-otlp-receiver
```

O endereço passa a ser `/api/v1/otlp/v1/metrics`. Quem alcança a porta consegue **escrever** no seu Prometheus, então não a deixe aberta.

E, no arquivo de configuração:

```yaml prometheus.yml
storage:
  tsdb:
    out_of_order_time_window: 30m

otlp:
  promote_resource_attributes:
    - service.version
    - deployment.environment.name
```

O `out_of_order_time_window` aceita amostras que chegam fora de ordem, comum quando há envio pela rede. O outro bloco é explicado adiante.

## O programa

```py forno.py
import time

from opentelemetry import metrics
from opentelemetry.exporter.otlp.proto.http.metric_exporter import OTLPMetricExporter
from opentelemetry.sdk.metrics import MeterProvider
from opentelemetry.sdk.metrics.export import PeriodicExportingMetricReader
from opentelemetry.sdk.resources import Resource

destino = OTLPMetricExporter(endpoint="http://localhost:9090/api/v1/otlp/v1/metrics")
metrics.set_meter_provider(MeterProvider(
    resource=Resource.create({
        "service.name": "forno",
        "service.instance.id": "loja-1",
        "service.version": "2.1.0",
        "deployment.environment.name": "producao",
    }),
    metric_readers=[PeriodicExportingMetricReader(destino, export_interval_millis=5000)],
))

medidor = metrics.get_meter("forno")
assadas = medidor.create_counter("forno.pizzas", description="Pizzas assadas.")
duracao = medidor.create_histogram("forno.assar.duration", unit="s",
                                   description="Tempo de cada pizza no forno.")

for n in range(60):
    inicio = time.perf_counter()
    time.sleep(0.1 + n % 3 * 0.05)
    assadas.add(1, {"sabor": ["calabresa", "margherita"][n % 2]})
    duracao.record(time.perf_counter() - inicio)

metrics.get_meter_provider().shutdown()
```

Ninguém ali fala em Prometheus, a não ser o endereço. Trocando essa linha, o mesmo programa envia a outro sistema.

## Os nomes mudam

O que apareceu no Prometheus:

```text saída
forno_assar_duration_seconds_bucket
forno_assar_duration_seconds_count
forno_assar_duration_seconds_sum
forno_pizzas_total
target_info
```

| No OpenTelemetry | No Prometheus |
| --- | --- |
| `forno.pizzas`, contador | `forno_pizzas_total` |
| `forno.assar.duration`, em `s` | `forno_assar_duration_seconds_…` |

Pontos viram `_`, a **unidade** entra no nome e contadores ganham `_total`. É assim que o PromQL de sempre funciona. Quem procura pelo nome escrito no código não acha, e pensa que nada chegou.

## Os rótulos

```text saída
forno_pizzas_total{deployment_environment_name="producao", instance="loja-1", job="forno", sabor="calabresa", service_version="2.1.0"} => 30
forno_pizzas_total{deployment_environment_name="producao", instance="loja-1", job="forno", sabor="margherita", service_version="2.1.0"} => 30
```

- **`service.name`** virou `job`.
- **`service.instance.id`** virou `instance`. Sem ele, duas cópias do programa escrevem na **mesma** série, e os números viram bagunça.
- **Versão** e **ambiente** estão ali porque o `promote_resource_attributes` mandou.

O resto dos dados do programa fica em uma série separada, a `target_info`, que vale sempre 1:

```text saída
target_info{deployment_environment_name="producao", instance="loja-1", job="forno", service_version="2.1.0", telemetry_sdk_language="python", telemetry_sdk_name="opentelemetry", telemetry_sdk_version="1.46.2"} => 1
```

Isso evita repetir dez rótulos em cada métrica. Para usá-los, junte as duas:

```promql
forno_pizzas_total * on (job, instance) group_left (telemetry_sdk_language) target_info
```

Se um atributo é usado **todo dia**, promova-o. Os outros deixe lá.

## E o up?

Quando o Prometheus busca, a métrica `up` diz se o alvo respondeu. No envio **não existe `up`**: se o programa morre, só há silêncio. Crie um alerta para a **ausência**:

```promql
absent_over_time(forno_pizzas_total[10m])
```

## Qual escolher?

| Situação | Sugestão |
| --- | --- |
| Só métricas, e já usa a biblioteca do Prometheus | **fique** |
| Quer traces também | OpenTelemetry nos dois |
| Pode trocar de fornecedor | OpenTelemetry |
| Tarefa curta, que termina logo | OpenTelemetry, que envia ao sair |
| Muitos programas enviando | um [Alloy](/conceitos/grafana-alloy) ou Collector no meio |

> [!nao] Medir duas vezes
>
> A biblioteca automática do OTel e a do Prometheus, juntas, contam o mesmo pedido em métricas diferentes. Escolha uma para cada sinal.

> [!atencao] Use os nomes combinados
>
> O OTel publica as **convenções semânticas**: `http.server.request.duration` é igual em toda linguagem. Seguindo-as, um dashboard pronto funciona na primeira vez.
