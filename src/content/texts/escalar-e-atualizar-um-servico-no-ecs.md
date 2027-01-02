> [!definicao]
>
> Um serviço do [ECS](/conceitos/cluster-task-definition-e-service-no-ecs) muda de dois jeitos. **Escalar** é mudar **quantas** tarefas existem, conforme o movimento. **Atualizar** é mudar **qual versão** elas rodam. Os dois acontecem com o sistema atendendo, e às vezes ao mesmo tempo.

> [!analogia] Os caixas do supermercado
>
> Quando a fila passa de quatro pessoas, toca a campainha e **abre mais um caixa**. Quando esvazia, ninguém fecha na mesma hora: espera-se um pouco, porque outra leva de clientes pode chegar. E na troca de turno, a caixa nova **senta antes** de a antiga levantar.

```animacao
caixas-do-supermercado-aws
```

## O termostato

Você escolhe um número, como "processador em 60%". O serviço faz uma regra de três:

```py escala.py
from math import ceil

ALVO, MINIMO, MAXIMO = 60, 2, 10
tarefas = 2
for hora, cpu in [("10h", 55), ("11h", 90), ("12h", 84), ("13h", 62), ("14h", 30), ("15h", 20)]:
    antes = tarefas
    tarefas = max(MINIMO, min(MAXIMO, ceil(tarefas * cpu / ALVO)))
    print(f"{hora}  cpu média {cpu}%  {antes} -> {tarefas} tarefas")
```

O resultado:

```text saída
10h  cpu média 55%  2 -> 2 tarefas
11h  cpu média 90%  2 -> 3 tarefas
12h  cpu média 84%  3 -> 5 tarefas
13h  cpu média 62%  5 -> 6 tarefas
14h  cpu média 30%  6 -> 3 tarefas
15h  cpu média 20%  3 -> 2 tarefas
```

Com duas tarefas a 90%, são necessárias três para voltar a 60%. É essa a fórmula do *target tracking*. O programa acima a refaz; na AWS, ela roda sobre as métricas do [CloudWatch](/conceitos/metricas-do-cloudwatch), que chegam de minuto em minuto.

## Ligar a escala

```bash ligar.sh
ALVO="--service-namespace ecs --scalable-dimension ecs:service:DesiredCount"

aws application-autoscaling register-scalable-target $ALVO \
  --resource-id service/quitanda/api --min-capacity 2 --max-capacity 10 >/dev/null

aws application-autoscaling put-scaling-policy $ALVO \
  --resource-id service/quitanda/api --policy-name cpu-em-60 \
  --policy-type TargetTrackingScaling \
  --target-tracking-scaling-policy-configuration '{
    "TargetValue": 60,
    "PredefinedMetricSpecification":
      {"PredefinedMetricType": "ECSServiceAverageCPUUtilization"},
    "ScaleOutCooldown": 60,
    "ScaleInCooldown": 300 }' \
  --query 'Alarms[].AlarmName' --output text | tr '\t' '\n' | sed -E 's/-[0-9a-f-]{36}$//'
```

```text saída
TargetTracking-service/quitanda/api-AlarmHigh
TargetTracking-service/quitanda/api-AlarmLow
```

A política criou **dois alarmes**: um para subir e outro para descer. A saída é do [emulador](/conceitos/emular-a-aws-no-computador-com-moto-e-localstack), que registra a política sem ter tarefas para medir.

Na AWS, o alarme de subir reage após 3 minutos acima do alvo, e o de descer, após 15 abaixo dele. Se o pico chega em trinta segundos, a escala não alcança. Aí o remédio é folga (alvo em 40%), [hora marcada](/conceitos/escala-preditiva-agendada-e-aquecimento-no-auto-scaling) ou a escala preditiva, que aprende o padrão da semana.

## Qual métrica escolher

| Métrica | Quando |
| --- | --- |
| Processador médio | O programa faz conta |
| `ALBRequestCountPerTarget` | O programa espera banco e outras APIs: o processador fica baixo com a fila cheia |
| Mensagens por tarefa, na fila | Consumidor de [SQS](/conceitos/filas-standard-e-fifo-no-sqs) |
| Memória | Quase nunca. Muitos programas não a devolvem, e o serviço sobe e nunca desce |

## A troca de versão

Dois números mandam na atualização comum, chamada *rolling*. O **mínimo saudável** diz quantas tarefas precisam ficar de pé, e o **máximo**, quantas podem existir juntas. Com quatro tarefas, contando as velhas (v) e as novas (n):

```py troca.py
from math import ceil, floor

def simula(n, minimo, maximo):
    velhas, novas, passos = n, 0, []
    chao, teto = ceil(n * minimo / 100), floor(n * maximo / 100)
    while novas < n or velhas:
        sobe = min(n - novas, teto - velhas - novas)
        desce = min(velhas, velhas + novas - chao)
        if sobe <= 0 and desce <= 0: return passos + ["travou: não pode subir nem descer"]
        if sobe > 0: novas += sobe
        else: velhas -= desce
        passos.append(f"{velhas}v+{novas}n")
    return passos

for minimo, maximo in [(100, 200), (100, 125), (50, 100), (100, 100)]:
    print(f"mínimo {minimo}%, máximo {maximo}%:", " | ".join(simula(4, minimo, maximo)))
```

O resultado:

```text saída
mínimo 100%, máximo 200%: 4v+4n | 0v+4n
mínimo 100%, máximo 125%: 4v+1n | 3v+1n | 3v+2n | 2v+2n | 2v+3n | 1v+3n | 1v+4n | 0v+4n
mínimo 50%, máximo 100%: 2v+0n | 2v+2n | 0v+2n | 0v+4n
mínimo 100%, máximo 100%: travou: não pode subir nem descer
```

A primeira linha é o **padrão**: liga quatro novas, confere e desliga as velhas. Gasta o dobro por alguns minutos, e não perde capacidade. A terceira não gasta a mais, e atende com metade durante a troca. A última é uma configuração impossível, que deixa a publicação parada.

Ligar novas antes de desligar velhas quer dizer que as **duas versões atendem juntas** por um tempo. Mudança de banco precisa aceitar as duas.

## Publicar

```bash
aws ecs update-service --cluster quitanda --service api \
  --task-definition quitanda-api:2 \
  --deployment-configuration \
    'deploymentCircuitBreaker={enable=true,rollback=true},minimumHealthyPercent=100,maximumPercent=200'

aws ecs wait services-stable --cluster quitanda --services api
```

O `deploymentCircuitBreaker` [desfaz sozinho](/conceitos/voltar-sozinho-circuit-breaker-de-publicacao-no-ecs) uma versão que não consegue ficar de pé. O `wait` faz o CI esperar o fim de verdade, em vez de dar certo no segundo seguinte ao pedido.

`--force-new-deployment` reinicia todas as tarefas sem mudar a versão. Serve para pegar um [segredo](/conceitos/segredos-e-variaveis-de-ambiente-na-task-no-ecs) que mudou.

## Os dois tropeços

**A quantidade que volta.** O Terraform diz `desired_count = 2`. A escala subiu para 8 no almoço. Alguém roda `terraform apply` por outro motivo, e o serviço cai para 2 no meio do pico. Cura:

```hcl trecho do serviço
lifecycle {
  ignore_changes = [desired_count]
}
```

**Banco sem conexões.** Cada tarefa abre dez conexões. Com dez tarefas, e o dobro durante a troca, são duzentas. O banco aceita cem. O teto da escala (`max-capacity`) é decidido pelo que está **atrás** do serviço, e o [RDS Proxy](/conceitos/rds-proxy) ajuda.

## Quanto a escala economiza

Dez tarefas fixas de 0,5 vCPU e 1 GB, contra dez só nas 4 horas de pico e três no resto:

```text Dez o tempo todo
Fargate, CPU (ARM)      3.650 vCPU-hora  US$    203,31
Fargate, memória (ARM)    7.300 GB-hora  US$     44,68
------------------------------------------------------
Total do mês                             US$    247,98
```

```text Dez no pico, três no resto
Fargate, CPU (ARM)      1.515 vCPU-hora  US$     84,39
Fargate, memória (ARM)    3.030 GB-hora  US$     18,54
------------------------------------------------------
Total do mês                             US$    102,93
```

Preços de São Paulo em 1º de janeiro de 2027.

> [!nao] Durante a publicação
>
> Enquanto uma versão nova entra, o serviço pode **subir** por causa da escala, e não desce. É uma proteção, para não tirar tarefas no momento mais delicado.

> [!atencao] Mínimo de dois, sempre
>
> Com uma tarefa só, qualquer troca de máquina vira queda. Duas, em zonas diferentes, são o piso da produção.
