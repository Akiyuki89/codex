> [!definicao]
>
> Um **gauge**, ou medidor, é uma métrica que **sobe e desce** e cujo valor **de agora** já faz sentido sozinho: temperatura, memória em uso, itens na fila, pizzas no forno.

> [!analogia] O ponteiro do combustível
>
> Você olha e sabe: **meio tanque**. Não precisa anotar nem fazer conta. Ele desce quando você anda e sobe no posto. Mas é só o **agora**: se alguém pegou o carro à noite, gastou tudo e reabasteceu, o ponteiro da manhã não conta a história.

```animacao
ponteiro-do-combustivel
```

## Criando um

```py medidor.py
from prometheus_client import Gauge, generate_latest

forno = Gauge("pizzas_no_forno", "Pizzas no forno agora.")
backup = Gauge("backup_ultimo_sucesso_timestamp_seconds", "Quando o backup terminou bem.")

forno.set(4)
forno.inc()
forno.dec(2)
backup.set_to_current_time()

print("\n".join(l for l in generate_latest().decode().split("\n") if "forno" in l or "backup" in l))
```

O resultado:

```text saída
# HELP pizzas_no_forno Pizzas no forno agora.
# TYPE pizzas_no_forno gauge
pizzas_no_forno 3.0
# HELP backup_ultimo_sucesso_timestamp_seconds Quando o backup terminou bem.
# TYPE backup_ultimo_sucesso_timestamp_seconds gauge
backup_ultimo_sucesso_timestamp_seconds 1.7985835149997709e+09
```

`set` define o valor. `inc` e `dec` somam e subtraem. Em Python há ainda `track_inprogress()`, que soma ao entrar em uma função e subtrai ao sair, mesmo se ela falhar.

## O valor de agora

```promql
pizzaria_forno_ocupado
```

```text resposta
pizzaria_forno_ocupado{instance="localhost:8000", job="pizzaria"} => 2
```

Diferente do contador, aqui o número cru responde à pergunta: estas são as pizzas no forno.

E no último meio minuto? De 2 em 2 segundos:

```text saída
3  1  2  4  3  3  4  10  12  12  12  10  1  1  1  2
```

Dá para ver a onda: um movimento calmo, uma enxurrada de pedidos, e a calma de novo.

## Resumindo um período

Para falar de um intervalo inteiro, há uma família de funções que terminam em `_over_time`:

| Consulta | Para que serve |
| --- | --- |
| `avg_over_time(x[30s])` | o uso típico |
| `max_over_time(x[30s])` | o pior momento **que foi fotografado** |
| `min_over_time(x[30s])` | a folga |

No nosso meio minuto:

```text saída
avg: 5.266666666666667
max: 12
min: 1
```

A média sozinha engana. Com ela, o forno parece tranquilo. O máximo mostra que ele chegou a lotar.

## O que a foto não mostra

O Prometheus passa de tempos em tempos. Entre uma visita e outra, o forno pode encher e esvaziar, e o gauge não conta.

Quando o pico importa, há duas saídas:

- Trocar por um **histograma**, que registra cada ocorrência.
- Trocar por um **contador** de acontecimentos: “quantas vezes o forno lotou”. Esse não perde nada.

## A hora, e não o tempo passado

O segundo medidor do exemplo guarda a **hora** em que o backup terminou bem, em segundos contados desde 1970, que é como os computadores marcam o tempo.

A tentação é guardar “minutos desde o último backup”. Só que, se o programa travar, esse número **congela** em um valor bonito. Guardando a hora, a conta é feita por quem pergunta:

```promql
time() - backup_ultimo_sucesso_timestamp_seconds > 26 * 3600
```

Em português: “avise se faz mais de 26 horas”. O programa pode estar morto há dias, e o aviso funciona.

## Um gauge com valor sempre 1

Às vezes a informação está nos **rótulos**, e não no número:

```text
pizzaria_info{versao="2.4.1", regiao="sul"} 1
```

O valor é sempre 1. Serve para descobrir que versão está rodando onde. É um padrão conhecido como *info metric*.

> [!nao] Usar rate em um gauge
>
> O `rate` acha que toda descida é um reinício e inventa um crescimento que não houve. Para saber quanto um gauge variou, use `delta`. Para a tendência, `deriv`.

> [!atencao] Somar gauges nem sempre faz sentido
>
> Somar a memória de cinco máquinas está certo. Somar a **porcentagem** de cinco máquinas dá 340% e não quer dizer nada. Some as partes e os totais, e só então divida.
