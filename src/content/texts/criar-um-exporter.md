> [!definicao]
>
> **Criar um exporter** é escrever um programa que, a cada visita do Prometheus, **pergunta** a um sistema como ele está e **responde** no formato de métricas. Serve para o que ninguém traduziu ainda: um equipamento, um sistema antigo, a API de um fornecedor.

> [!analogia] O bilhete na porta da geladeira
>
> O termômetro da câmara fria mostra um número que ninguém do escritório vê. Alguém passa a **ler e copiar em um papel** na porta, no formato que todos entendem. E combina uma regra: se o termômetro estiver apagado, escreve “**sem leitura**”, em vez de repetir o número de ontem.

```animacao
bilhete-na-porta-da-geladeira
```

## O sistema que não fala a nossa língua

O forno novo tem um computador que responde em JSON:

```bash
curl -s forno.local:7000/estado
```

```json resposta
{"temp_f": 651.2, "porta": "fechada", "ciclos": 1284, "zonas": [{"nome": "piso", "kw": 3.1}, {"nome": "teto", "kw": 4.4}]}
```

A temperatura vem em Fahrenheit, a potência em quilowatts, e a porta, em palavras.

## O exporter

```py forno_exporter.py
import json, time, urllib.request
from prometheus_client import start_http_server
from prometheus_client.core import CounterMetricFamily, GaugeMetricFamily, REGISTRY

FORNO = "http://localhost:7000/estado"

class Forno:
    def collect(self):
        inicio = time.perf_counter()
        try:
            with urllib.request.urlopen(FORNO, timeout=3) as r:
                d = json.load(r)
        except (OSError, ValueError):
            d = None

        yield GaugeMetricFamily("forno_up", "1 se o forno respondeu.", value=int(d is not None))
        yield GaugeMetricFamily("forno_scrape_duration_seconds", "Quanto demorou a pergunta.",
                                value=time.perf_counter() - inicio)
        if d is None:
            return

        yield GaugeMetricFamily("forno_temperature_celsius", "Temperatura interna.",
                                value=(d["temp_f"] - 32) * 5 / 9)
        yield GaugeMetricFamily("forno_door_open", "1 se a porta está aberta.",
                                value=int(d["porta"] != "fechada"))
        yield CounterMetricFamily("forno_cycles", "Fornadas desde a fábrica.", value=d["ciclos"])

        potencia = GaugeMetricFamily("forno_zone_power_watts", "Potência por zona.", labels=["zona"])
        for z in d["zonas"]:
            potencia.add_metric([z["nome"]], z["kw"] * 1000)
        yield potencia

if __name__ == "__main__":
    REGISTRY.register(Forno())
    start_http_server(9700)
    while True:
        time.sleep(3600)
```

O método `collect` roda **a cada visita**. Ele pergunta ao forno naquele instante e monta as métricas do zero. Por isso não usamos `Gauge` e `Counter` comuns, que guardam valor: aqui, quem sabe o valor é o forno.

```bash
python forno_exporter.py &
curl -s localhost:9700/metrics | grep '^forno'
```

```text saída
forno_up 1.0
forno_scrape_duration_seconds 0.0008707020024303347
forno_temperature_celsius 344.0
forno_door_open 0.0
forno_cycles_total 1284.0
forno_zone_power_watts{zona="piso"} 3100.0
forno_zone_power_watts{zona="teto"} 4400.0
```

A tradução aconteceu: graus Celsius, watts, e a porta virou 0 ou 1. A biblioteca acrescentou o `_total` ao contador sozinha.

## Quando o forno desliga

```bash
curl -s localhost:9700/metrics | grep '^forno'
```

```text saída
forno_up 0.0
forno_scrape_duration_seconds 0.0002826650161296129
```

Esta é a parte que diferencia um bom exporter:

- A página **continua respondendo**. O `up` do Prometheus segue em 1, porque o exporter está vivo.
- **`forno_up` vale 0.** O problema tem nome.
- A temperatura **sumiu**. Se repetíssemos o último valor, o painel mostraria um forno perfeito a 344 graus por dias.

## Decisões que evitam dor de cabeça

| Pergunta | Resposta |
| --- | --- |
| Perguntar na visita ou guardar em cache? | na visita, se leva menos de alguns segundos |
| E se for lento, ou cobrado por chamada? | pergunte a cada N minutos e mostre a **idade** do dado |
| Vários fornos iguais? | um exporter, com o endereço como parâmetro, igual ao Blackbox |
| Texto como “aberta”? | vire 0 ou 1, ou uma série para cada situação |
| Que porta? | consulte a lista de portas do projeto e escolha uma livre |

O tempo limite da pergunta, aqui de 3 segundos, precisa ser **menor** que o da visita, que é de 10 por padrão. Senão o Prometheus desiste antes de você conseguir dizer “o forno não respondeu”.

## Teste como qualquer programa

```bash
curl -s localhost:9700/metrics | promtool check metrics
```

Rode isso no CI. E escreva dois testes: um com a resposta normal, outro com o aparelho fora do ar.

## Em qual linguagem?

**Go** é a tradição: gera um executável só, fácil de copiar para qualquer máquina. **Python** é mais rápido de escrever. Para um caso simples, nem precisa de programa: um script agendado que grava um arquivo para o *textfile collector* do Node Exporter resolve em cinco linhas. E, para APIs que já devolvem JSON, existe um exporter genérico pronto, o `json_exporter`.

> [!nao] Um laço que atualiza a cada 30 segundos
>
> Se o laço travar, a página segue mostrando números velhos, com cara de novos. Coletar na hora da visita evita isso por construção.

> [!atencao] O exporter vê a senha do sistema
>
> Ele guarda credenciais para perguntar. Leia de variável ou arquivo protegido, e nunca escreva o endereço completo com senha no log.
