> [!definicao]
>
> Um **target**, ou alvo, é um endereço que o Prometheus visita. Um **job** é um grupo de alvos que fazem **a mesma coisa**, como três cópias da mesma API. O **intervalo de coleta** é o tempo entre uma visita e outra.

> [!analogia] Os carteiros e as rotas
>
> A rota “centro” tem 40 casas. **A rota é o job, cada casa é um alvo.** O carteiro não faz uma rota para cada casa. E a frequência depende do lugar: o hospital recebe duas vezes por dia, o sítio, uma vez por semana.

```animacao
carteiros-e-rotas
```

## Um job, três cópias

```yaml prometheus.yml
global:
  scrape_interval: 15s

scrape_configs:
  - job_name: pizzaria
    static_configs:
      - targets: ["localhost:8001", "localhost:8002"]
        labels: { loja: centro }
      - targets: ["localhost:8003"]
        labels: { loja: praia }
```

O bloco `labels` cola rótulos extras em todos os alvos daquele grupo. É útil para o que o programa **não sabe** sobre si, como a loja ou a região.

```promql
up
```

```text resposta
up{instance="localhost:8001", job="pizzaria", loja="centro"} => 1
up{instance="localhost:8003", job="pizzaria", loja="praia"} => 1
up{instance="localhost:8002", job="pizzaria", loja="centro"} => 1
```

Agora dá para perguntar por cópia, por loja ou pelo conjunto:

```promql
sum by (loja) (http_requests_total)
```

```text resposta
{loja="centro"} => 3
{loja="praia"} => 3
```

E quantas cópias estão fora do ar?

```promql
count(up{job="pizzaria"} == 0)
```

Resposta vazia quer dizer nenhuma.

## Job novo ou alvo novo?

- **Mesmo programa, outra máquina:** mais um alvo.
- **Programa diferente:** outro job.
- **Mesmo programa, produção e testes:** o mesmo job, com um rótulo `ambiente`. Assim as consultas servem para os dois.

## As opções mais usadas

```yaml
  - job_name: pagamentos
    scheme: https
    metrics_path: /interno/metricas
    params:
      formato: ["prometheus"]
    scrape_interval: 30s
    scrape_timeout: 10s
    static_configs:
      - targets: ["pagamentos.exemplo.com:443"]
```

| Opção | Para que serve | Padrão |
| --- | --- | --- |
| `scheme` | `http` ou `https` | `http` |
| `metrics_path` | o endereço da página | `/metrics` |
| `params` | o que vai depois do `?` | nada |
| `scrape_timeout` | quanto esperar | 10 segundos |

O tempo limite não pode ser **maior** que o intervalo. Seria começar a visita seguinte com a anterior aberta. O conferidor barra:

```text saída
Checking e.yml

  FAILED: parsing YAML file e.yml: scrape timeout greater than scrape interval for scrape config with job name "lento"
```

## Qual intervalo escolher

Cada visita guarda um valor para cada série. Dividir o intervalo por dois **dobra** o disco. Para 50 mil séries, guardadas por 30 dias, com cerca de 1,5 byte por valor:

```text saída
a cada  5 s    25.9 bilhões de valores    38.9 GB
a cada 15 s     8.6 bilhões de valores    13.0 GB
a cada 30 s     4.3 bilhões de valores     6.5 GB
a cada 60 s     2.2 bilhões de valores     3.2 GB
```

- **15 ou 30 segundos:** a escolha comum para serviços.
- **60 segundos:** máquinas, discos, coisas que mudam devagar.
- **5 segundos ou menos:** só com um motivo escrito.

Quanto menor o intervalo, mais cedo você percebe. Só que o alerta costuma esperar alguns **minutos** para ter certeza. Trocar 15 por 5 segundos adianta muito pouco.

## O intervalo manda na consulta

Para calcular uma velocidade, o `rate` precisa de pelo menos **dois** valores dentro da janela. Com coleta a cada 60 segundos, `rate(x[1m])` quase sempre volta vazio.

A regra prática: janela de pelo menos **quatro vezes** o intervalo. Com 15 segundos, `[1m]`. Com 60, `[4m]`.

Por isso é melhor usar poucos intervalos diferentes na casa. Cada um pede uma janela própria nas consultas.

> [!nao] Um job para cada máquina
>
> `api-1`, `api-2` e `api-3` como jobs separados obrigam a listar todos em cada consulta. Quando nascer a quarta, os painéis não a verão. Use um job com três alvos.

> [!atencao] A visita tem hora marcada
>
> O Prometheus espalha as visitas dentro do intervalo, para não bater em todos ao mesmo tempo. Dois alvos nunca são fotografados no mesmo instante, e somas entre eles são uma ótima aproximação.
