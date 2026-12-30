> [!definicao]
>
> Toda amostra tem um **valor** e uma **hora**. Um problema de **relógio** é quando as máquinas discordam da hora. Um problema de **atraso** é quando a amostra chega depois. Os dois fazem o gráfico contar uma história fora de ordem.

> [!analogia] As testemunhas com relógios diferentes
>
> Uma diz que o barulho foi às 22h05. Outra, que a luz apagou às 22h02, então **antes** do barulho. O relógio da segunda estava cinco minutos atrasado. A investigação inteira partiu na direção errada por causa de **um ponteiro**.

```animacao
testemunhas-e-relogios
```

## De quem é a hora?

Na coleta normal, a página de métricas traz só valores. Quem carimba a hora é o **Prometheus**, no momento da visita. Um alvo com o relógio errado **não estraga nada**.

O relógio do alvo entra em cena quando:

- a página traz a hora ao lado do valor, como alguns exporters fazem;
- o programa **envia** os dados, por OTLP ou *remote write*;
- a métrica **é** uma hora, como `process_start_time_seconds`;
- você compara com **logs** e **traces**, que usam a hora da máquina.

## O que o Prometheus recusa

Um programa que manda a hora junto, com quatro relógios diferentes:

```text saída
certo           up=1   guardadas: sim consulta agora: 7
atrasado-5min   up=1   guardadas: sim consulta agora: (vazio)
atrasado-3h     up=1   guardadas: não consulta agora: (vazio)
adiantado-3h    up=1   guardadas: não consulta agora: (vazio)
```

O `up` é 1 em todos: a visita deu certo. Mesmo assim, as amostras muito velhas e as do futuro foram **jogadas fora**. A única pista é uma linha no log:

```text saída
msg="Error on ingesting samples that are too old or are too far into the future"
```

O de cinco minutos é o pior caso. As amostras **foram** guardadas, e a consulta de agora volta vazia, porque elas estão no passado.

A solução é não mandar a hora. Se não dá para mudar o programa, ignore-a:

```yaml
scrape_configs:
  - job_name: fila
    honor_timestamps: false
```

## Fora de ordem

Dados que chegam **por envio** podem se atrasar na rede. Por padrão, uma amostra mais velha que a última da mesma série é recusada, com *out of order sample*. Para aceitar:

```yaml
storage:
  tsdb:
    out_of_order_time_window: 30m
```

Trinta minutos cobrem uma queda curta de rede. Janela maior custa memória.

## Enxergar o relógio torto

O Node Exporter publica a hora de cada máquina. Compare com o momento da coleta:

```promql
abs(node_time_seconds - timestamp(node_time_seconds)) > 1
```

E o alerta que evita tudo isso:

```yaml
- alert: RelogioFora
  expr: abs(node_timex_offset_seconds) > 0.05 or node_timex_sync_status == 0
  for: 10m
```

O conserto é o de sempre: **NTP** ligado em todas as máquinas, como em [Relógios certos](/conceitos/relogios-certos-ntp-e-fusos). Em contêineres, a hora vem da máquina de baixo.

## O último ponto mente

O gráfico sempre “cai” no finzinho? Não é queda. O último intervalo ainda **não terminou**, ou parte dos dados não chegou. É mais visível com fontes de nuvem, que atrasam minutos.

- No Grafana, termine o período em `now-1m`.
- Nos alertas, dê uma folga: `rate(x[5m] offset 1m)`.

## Fuso horário

O Prometheus guarda tudo em **UTC**, sem fuso. Quem converte é a tela. Em regras com horário, faça a conta:

```promql
hour(vector(time() - 3 * 3600))
```

Isso é a hora de Brasília. Sem o desconto, um alerta “só em horário comercial” começa às 6h.

E diga sempre o fuso ao escrever sobre um incidente. “Às 20h05” e “às 23h05 UTC” são o mesmo instante, e já atrapalharam muita gente.

> [!nao] Comparar máquinas pelos logs
>
> Se dois logs mostram o efeito antes da causa, confira os relógios **antes** de inventar uma teoria.

> [!atencao] Use o trace para a ordem
>
> Dentro de um rastro, cada etapa sabe quem a chamou. A ordem fica certa mesmo com relógios um pouco tortos.
