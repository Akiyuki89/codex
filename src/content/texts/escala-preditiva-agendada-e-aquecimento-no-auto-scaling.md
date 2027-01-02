> [!definicao]
>
> A [política de escala](/conceitos/politicas-de-escala-no-auto-scaling) comum espera a fila crescer para agir. Quando o movimento sobe de repente, ela chega atrasada. Três recursos chegam **antes**: a escala **agendada** (hora marcada), a **preditiva** (aprende o hábito) e o **warm pool** (servidores pré-aquecidos).

> [!analogia] O pão das seis
>
> A padaria abre às 6h, e a fila se forma às 5h55. Se o padeiro acender o forno quando vir a fila, o pão sai às 6h40. Ele acende às **5h**, porque todo dia é igual. E deixa a massa **já enrolada na geladeira**, para o dia em que aparecer uma excursão sem avisar.

```animacao
pao-das-seis-aws
```

## O tamanho do atraso

Uma simulação: às 8h, a quitanda envia o aviso de promoção, e os pedidos pulam de 200 para 1.000 por segundo em um minuto. Cada servidor aguenta 100.

```py promocao.py
CAPACIDADE, N = 100, 30                         # minutos observados

def pedidos(m): return 200 if m < 5 else 1000   # a mensagem sai no minuto 5

def dia(nome, demora, antes=0, teto=14):
    prontos, chegam, recusados = 4, {}, 0
    for m in range(N):
        prontos += chegam.pop(m, 0)
        recusados += max(0, pedidos(m) - prontos * CAPACIDADE) * 60
        if m == 5 - antes and antes:            # alguém pediu antes da hora
            chegam[m + demora] = teto - prontos
        elif not antes and m == 7:              # a média de 2 minutos acusou
            chegam[m + demora] = teto - prontos
    print(f"{nome:30} {recusados:10.0f}")

print("estratégia                       recusados")
dia("só reage, liga em 4 min", 4)
dia("só reage, warm pool (1 min)", 1)
dia("agendada 10 min antes", 4, antes=10 - 5)
```

```text simulação
estratégia                       recusados
só reage, liga em 4 min            216000
só reage, warm pool (1 min)        108000
agendada 10 min antes                   0
```

O pool desligado corta o tempo de ligar, mas não o tempo de **perceber**. A hora marcada corta os dois.

## Agendada: você sabe a hora

```bash
aws autoscaling put-scheduled-update-group-action --auto-scaling-group-name quitanda-site \
  --scheduled-action-name sabado-de-feira --recurrence '30 5 * * 6' \
  --time-zone America/Sao_Paulo --min-size 8

aws autoscaling put-scheduled-update-group-action --auto-scaling-group-name quitanda-site \
  --scheduled-action-name sabado-acabou --recurrence '0 14 * * 6' \
  --time-zone America/Sao_Paulo --min-size 3
```

Repare que só o **mínimo** muda. Assim, a política comum continua livre para pôr mais, se oito não bastarem. Sem o `--time-zone`, a hora é UTC, três horas à frente de São Paulo, e a feira de sábado ganha reforço às 2h30 da madrugada.

## Preditiva: a AWS aprende a hora

A política preditiva olha até **14 dias** de história, acha o que se repete por hora e por dia da semana e desenha as próximas 48 horas. Ela refaz a previsão a cada 6 horas e precisa de ao menos 24 horas de dados.

```json previsao.json
{
  "MetricSpecifications": [{
    "TargetValue": 50,
    "PredefinedMetricPairSpecification": { "PredefinedMetricType": "ASGCPUUtilization" }
  }],
  "Mode": "ForecastOnly",
  "SchedulingBufferTime": 300
}
```

```bash
aws autoscaling put-scaling-policy --auto-scaling-group-name quitanda-site \
  --policy-name habito-da-semana --policy-type PredictiveScaling \
  --predictive-scaling-configuration file://previsao.json
```

Comece com `ForecastOnly`: ela só desenha o gráfico, sem ligar nada. Compare duas semanas de previsão com a realidade e então mude para `ForecastAndScale`. O `SchedulingBufferTime` manda ligar cinco minutos antes.

Ela **nunca desliga** servidores. Quem faz isso é a política de target tracking, e as duas andam juntas.

## Warm pool: a massa na geladeira

Um **warm pool** é uma fila de servidores que já ligaram, instalaram tudo e foram **desligados**. Desligado, um servidor não cobra hora de máquina: paga-se só o disco.

```text cinco servidores parados, com 20 GB cada
Disco EBS gp3  100 GB  US$     15,20
------------------------------------
Total do mês           US$     15,20
```

```text os mesmos cinco ligados à espera
EC2 m7g.large  3.650 horas  US$    474,86
Disco EBS gp3       100 GB  US$     15,20
-----------------------------------------
Total do mês                US$    490,06
```

Vale a pena quando o primeiro arranque é longo: baixar modelos, aquecer cache, instalar programa de terceiros. Se a sua imagem sobe em 40 segundos, não crie um pool: ele só acrescenta uma peça para cuidar.

## Qual usar

| Situação | Use |
|---|---|
| Feira, folha de pagamento, campanha com hora | agendada |
| Movimento de escritório: sobe às 8h, cai às 18h | preditiva e target tracking |
| Subida sem aviso e servidor lento para nascer | warm pool e alvo mais baixo |
| Subida sem aviso e servidor rápido | só target tracking |

> [!atencao] A agendada que abaixou a guarda
>
> A ação das 14h define `--desired-capacity 3` junto com o mínimo. Naquele sábado, às 14h, o site estava cheio com onze servidores, e o agendamento desligou oito. Em ações que **reduzem**, mexa só no mínimo, e deixe a política comum decidir a hora de desligar.
