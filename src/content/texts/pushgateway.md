> [!definicao]
>
> O **Pushgateway** é um programa que **recebe** métricas de tarefas curtas e as **guarda**, para o Prometheus buscar na próxima visita. É uma exceção ao modelo de puxar, feita para casos específicos.

> [!analogia] A caixa de correio
>
> O carteiro só passa às 10h, e você sai às 7h. Então deixa a carta **na caixa**. Funciona. Mas repare: a carta continua ali mesmo que você **se mude**. Se ninguém esvaziar, o carteiro entrega a mesma notícia velha todos os dias.

```animacao
caixa-de-correio
```

## O caso típico

O fechamento do caixa da Nina roda às 2h da manhã e leva 4 segundos. O Prometheus visita a cada 15. Quando ele chega, já acabou.

```bash fechamento.sh
#!/bin/bash
set -euo pipefail
inicio=$(date +%s%N)

pedidos=212      # … aqui o trabalho de verdade …
sleep 0.4

duracao=$(( ($(date +%s%N) - inicio) / 1000000 ))
cat <<FIM | curl -s --fail --data-binary @- http://localhost:9091/metrics/job/fechamento_do_caixa
# TYPE fechamento_ultimo_sucesso_timestamp_seconds gauge
fechamento_ultimo_sucesso_timestamp_seconds $(date +%s)
# TYPE fechamento_duration_seconds gauge
fechamento_duration_seconds $(awk "BEGIN { print $duracao / 1000 }")
# TYPE fechamento_pedidos gauge
fechamento_pedidos $pedidos
FIM
```

O trecho final do endereço, `job/fechamento_do_caixa`, é o **grupo**: o nome da gaveta em que os números ficam. Enviar de novo para o mesmo grupo substitui os valores.

O envio é a **última** coisa do script. Se algo falhar antes, o `set -e` interrompe, e a hora do último sucesso não é atualizada. É exatamente o que queremos.

```bash
bash fechamento.sh
curl -s localhost:9091/metrics | grep ^fechamento
```

```text saída
fechamento_duration_seconds{instance="",job="fechamento_do_caixa"} 0.402
fechamento_pedidos{instance="",job="fechamento_do_caixa"} 212
fechamento_ultimo_sucesso_timestamp_seconds{instance="",job="fechamento_do_caixa"} 1.798586444e+09
```

## A coleta

```yaml prometheus.yml
global:
  scrape_interval: 15s

scrape_configs:
  - job_name: pushgateway
    honor_labels: true
    static_configs:
      - targets: ["localhost:9091"]
```

Sem **`honor_labels: true`**, o Prometheus trocaria o `job` de todo mundo por `pushgateway`, e o seu iria parar em `exported_job`.

```text resposta
fechamento_pedidos{job="fechamento_do_caixa"} => 212
```

## Os números que não morrem

A tarefa já acabou há tempos. O valor continua lá, e o Prometheus o recolhe a cada visita, com cara de novo. Se o fechamento **parar de rodar** por uma semana, o painel mostrará “212 pedidos” todos os dias.

É o maior problema desta ferramenta. A saída é olhar a **idade**, e não o valor:

```promql
time() - fechamento_ultimo_sucesso_timestamp_seconds
```

```text resposta
{job="fechamento_do_caixa"} => 13.322999954223633
```

São os segundos desde o último sucesso. O alerta:

```yaml
- alert: FechamentoNaoRodou
  expr: time() - fechamento_ultimo_sucesso_timestamp_seconds > 26 * 3600
```

O próprio Pushgateway também anota quando recebeu cada grupo, em `push_time_seconds`.

Para esvaziar a gaveta:

```bash
curl -X DELETE localhost:9091/metrics/job/fechamento_do_caixa
curl -s localhost:9091/metrics | grep -c ^fechamento
```

```text saída
0
```

## Quando sim e quando não

| Situação | Pushgateway? | Em vez dele |
| --- | --- | --- |
| Tarefa agendada, que não pertence a uma máquina | **sim** | |
| Tarefa agendada presa a uma máquina | evite | *textfile collector* do Node Exporter |
| Trabalho do Kubernetes | talvez | kube-state-metrics já conta sucesso e falha |
| API que fica no ar | **não** | a visita comum |
| Rede fechada, sem entrada | **não** | um Prometheus lá dentro, com `remote_write` |
| Aplicativo no celular do cliente | **não** | uma API sua recebe e conta |

## O que se perde ao empurrar

- O **`up`** deixa de valer. Ele diz se o Pushgateway vive, e não se a sua tarefa vive.
- É um **ponto único**. Se ele cair, todas as tarefas ficam sem métricas.
- Contadores não funcionam como se espera. Cada envio **substitui** o anterior, e nada é somado.

> [!nao] Uma gaveta por execução
>
> Colocar a data ou o número da execução no grupo cria uma gaveta nova por dia, para sempre. O grupo deve ser o nome da tarefa.

> [!atencao] Ele esquece ao reiniciar
>
> Por padrão tudo fica na memória. Para sobreviver a um reinício, use `--persistence.file`. E ele não tem senha: qualquer um que alcance a porta pode escrever o que quiser.
