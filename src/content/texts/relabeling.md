> [!definicao]
>
> **Relabeling** é reescrever rótulos por meio de regras, no caminho entre a descoberta e o disco. Com ele você **escolhe** quais alvos visitar, **renomeia** ou cria rótulos e **descarta** métricas que não interessam.

> [!analogia] A esteira dos Correios
>
> As caixas passam por uma esteira com funcionários em fila. Um **separa** o que não é daqui. Outro **cola uma etiqueta** com o bairro. O último **joga fora** a propaganda. Cada um faz uma coisa só, na ordem, e a caixa que chega ao fim está pronta para guardar.

```animacao
esteira-dos-correios
```

## Dois momentos

**Onde cada regra age**

```fluxo
Descoberta | lista de alvos
relabel_configs | quem visitar?
Visita | lê /metrics
metric_relabel_configs | o que guardar?
Disco | séries
```

Os dois blocos usam a mesma escrita. O que muda é **sobre o quê** eles agem.

## Como é uma regra

```yaml
- source_labels: [ambiente]      # olhe para este rótulo
  regex: producao                # combina com isto?
  action: keep                   # então faça isto
```

O `regex` é uma *expressão regular*, um molde de texto: `.*` quer dizer “qualquer coisa”, e `a|b` quer dizer “a ou b”. No Prometheus, o molde precisa combinar com o texto **inteiro**.

As ações do dia a dia:

| Ação | O que faz |
| --- | --- |
| `keep` | fica só com quem combina |
| `drop` | joga fora quem combina |
| `replace` | escreve um rótulo novo (é a padrão) |
| `labeldrop` | apaga rótulos pelo nome |
| `labelmap` | copia vários rótulos de uma vez, trocando o nome |

## Antes da visita: escolher e enfeitar

A lista descoberta tem quatro cópias, com nomes compridos. Queremos só as de produção, e um rótulo curto com o nome da loja:

```json alvos.json
[
  { "targets": ["localhost:8001"], "labels": { "ambiente": "producao", "maquina": "api-centro-01" } },
  { "targets": ["localhost:8002"], "labels": { "ambiente": "producao", "maquina": "api-praia-01" } },
  { "targets": ["localhost:8003"], "labels": { "ambiente": "teste",    "maquina": "api-centro-99" } }
]
```

```yaml prometheus.yml
global:
  scrape_interval: 5s

scrape_configs:
  - job_name: pizzaria
    file_sd_configs:
      - files: ["alvos.json"]
    relabel_configs:
      - source_labels: [ambiente]
        regex: producao
        action: keep

      - source_labels: [maquina]
        regex: "api-(.+)-[0-9]+"
        target_label: loja
        replacement: "$1"

      - regex: maquina
        action: labeldrop
```

Lendo em voz alta: fique só com quem é de produção. Do nome da máquina, pegue o pedaço do meio, o que está entre parênteses, e coloque no rótulo `loja`. Depois, jogue fora o rótulo `maquina`.

```promql
up
```

```text resposta
up{ambiente="producao", instance="localhost:8002", job="pizzaria", loja="praia"} => 1
up{ambiente="producao", instance="localhost:8001", job="pizzaria", loja="centro"} => 1
```

O alvo de teste nem foi visitado. E o que foi descartado continua visível para investigação:

```bash
curl -s localhost:9090/api/v1/targets?state=dropped \
  | jq -c '.data.droppedTargets[].discoveredLabels | {__address__, ambiente}'
```

```json saída
{"__address__":"localhost:8003","ambiente":"teste"}
```

## Os rótulos especiais

Antes da visita existem alguns rótulos com dois sublinhados que **mandam na visita**:

- `__address__`: para onde ir.
- `__metrics_path__`: que página pedir.
- `__scheme__`: `http` ou `https`.
- `__param_x`: um parâmetro na URL.

Trocar o valor deles muda o destino. O Blackbox Exporter depende disso, como veremos adiante.

## Depois da visita: jogar fora o que pesa

Aqui a regra olha cada **métrica** recebida. O nome dela está em `__name__`:

```yaml
    metric_relabel_configs:
      - source_labels: [__name__]
        regex: "process_.+|python_.+"
        action: drop

      - source_labels: [__name__, le]
        regex: "http_request_duration_seconds_bucket;(0.005|0.01|2.5)"
        action: drop
```

A segunda regra junta dois rótulos com `;` no meio. Ela descarta três baldes do histograma que ninguém usa.

Quantas séries cada alvo entrega, antes e depois:

```text saída
antes
{loja="centro"} => 23
{loja="praia"} => 23

depois
{loja="centro"} => 14
{loja="praia"} => 14
```

É o remédio mais rápido quando um programa que você **não controla** entrega métricas demais. O alvo continua mandando tudo, mas o que você não quer não ocupa memória nem disco.

## Testar sem publicar

- `promtool check config` confere a escrita.
- A página `localhost:9090/service-discovery` mostra cada alvo antes e depois.
- Comece por uma regra só. Com cinco juntas, é difícil saber qual jogou tudo fora.

> [!nao] Filtrar no lugar errado
>
> Descartar **alvos** em `metric_relabel_configs` não economiza a visita: ela já aconteceu. Alvo se escolhe antes, métrica se escolhe depois.

> [!atencao] Apagar um rótulo que diferenciava
>
> Se duas séries só mudavam no rótulo que você removeu, elas viram **a mesma**, com dois valores. O Prometheus aceita uma e descarta a outra. Antes de um `labeldrop`, confirme que as séries continuam diferentes sem ele.
