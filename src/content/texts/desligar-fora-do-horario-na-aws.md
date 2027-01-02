> [!definicao]
>
> O ambiente de **teste** costuma ser uma cópia do de produção, ligada dia e noite, usada em horário comercial. **Desligar fora do horário** é fazer ela dormir quando o time dorme. É o corte que menos dói.

> [!analogia] O ar ligado no domingo
>
> O escritório fecha na sexta às 18h, e o ar-condicionado fica ligado até segunda. Ninguém está lá. Ninguém reclama. Ninguém **sabe**. A Jandira colocou um **timer** na tomada: desliga às 20h, liga às 7h40, para a sala já estar fresca. Quem vier no sábado aperta um botão.

```animacao
ar-ligado-no-domingo-aws
```

## Quanto dá

Das 8h às 20h, de segunda a sexta, são 60 horas por semana. O resto, 108, é ar-condicionado em sala vazia.

```text o ambiente de teste ligado sempre
2 servidores           1.460 horas  US$    189,95
banco, uma zona          730 horas  US$    100,01
discos dos servidores       100 GB  US$     15,20
disco do banco              100 GB  US$     21,90
-------------------------------------------------
Total do mês                        US$    327,06
```

```text o mesmo, 60 horas por semana
2 servidores           522 horas  US$     67,91
banco, uma zona        261 horas  US$     35,76
discos dos servidores     100 GB  US$     15,20
disco do banco            100 GB  US$     21,90
-----------------------------------------------
Total do mês                      US$    140,77
```

As horas caem 64%. Os discos ficam iguais, porque guardar não depende de estar ligado.

## Montar com o EventBridge Scheduler

O [Scheduler](/conceitos/scheduler-tarefas-com-hora-marcada-no-eventbridge) chama a API da AWS direto, sem função no meio:

```bash agenda.sh
agendar() {   # nome, horário, ação
  aws scheduler create-schedule --name "$1" --schedule-expression "$2" \
    --schedule-expression-timezone America/Sao_Paulo --flexible-time-window Mode=OFF \
    --target "{\"Arn\": \"arn:aws:scheduler:::aws-sdk:$3\",
               \"RoleArn\": \"arn:aws:iam::123456789012:role/quitanda-agenda\",
               \"Input\": \"$4\"}" --query ScheduleArn --output text >/dev/null
}
MAQ='{\"InstanceIds\": [\"i-0aaa\", \"i-0bbb\"]}'
BANCO='{\"DbInstanceIdentifier\": \"pedidos-teste\"}'
agendar teste-dorme  'cron(0 20 ? * MON-FRI *)'  ec2:stopInstances    "$MAQ"
agendar teste-acorda 'cron(40 7 ? * MON-FRI *)'  ec2:startInstances   "$MAQ"
agendar banco-dorme  'cron(0 20 ? * MON-FRI *)'  rds:stopDBInstance   "$BANCO"
agendar banco-acorda 'cron(20 7 ? * MON-FRI *)'  rds:startDBInstance  "$BANCO"

for a in teste-dorme teste-acorda banco-dorme banco-acorda; do
  aws scheduler get-schedule --name $a --output text \
    --query '[Name, ScheduleExpression, Target.Arn, State]'
done
```

```text saída no emulador
teste-dorme	cron(0 20 ? * MON-FRI *)	arn:aws:scheduler:::aws-sdk:ec2:stopInstances	ENABLED
teste-acorda	cron(40 7 ? * MON-FRI *)	arn:aws:scheduler:::aws-sdk:ec2:startInstances	ENABLED
banco-dorme	cron(0 20 ? * MON-FRI *)	arn:aws:scheduler:::aws-sdk:rds:stopDBInstance	ENABLED
banco-acorda	cron(20 7 ? * MON-FRI *)	arn:aws:scheduler:::aws-sdk:rds:startDBInstance	ENABLED
```

O banco acorda vinte minutos antes, porque demora mais. Sem o fuso, 20h seriam 17h em São Paulo, no meio do expediente.

O emulador guarda os agendamentos, mas não os dispara.

## Muitas máquinas: por etiqueta

Lista de máquinas envelhece. A solução pronta da AWS, **Instance Scheduler on AWS**, lê uma etiqueta como `Schedule=comercial` e cuida de EC2 e RDS em várias contas e regiões. Ela roda na sua conta e tem custo próprio; a AWS estima cerca de US$ 13 por mês na Virgínia. Abaixo de dez máquinas, o Scheduler sozinho resolve.

## O jeito de cada serviço

| Serviço | Como dorme | Cuidado |
|---|---|---|
| EC2 sozinha | parar | o IP público comum muda; o Elastic IP continua cobrando |
| Auto Scaling | mínimo e desejado em 0, por [ação agendada](/conceitos/escala-preditiva-agendada-e-aquecimento-no-auto-scaling) | se você só parar a máquina, o grupo cria outra |
| ECS e Fargate | `desiredCount` em 0 | o balanceador continua cobrando |
| RDS | parar | religa sozinho em **7 dias** |
| Aurora Serverless v2 | mínimo 0: pausa sem uso | demora alguns segundos para acordar |
| Lambda, DynamoDB sob demanda | nada a fazer | já dormem |
| NAT Gateway e balanceador | não param | apague e recrie com Terraform, se valer |

O RDS que volta em sete dias pega muita gente: alguém parou o banco "para sempre", e ele está ligado há dois meses. O agendamento acima resolve, porque manda parar **toda noite**. Banco que ninguém usa se apaga, com uma última cópia.

## Exceções sem briga

O desligamento falha quando atrapalha alguém às 21h de uma entrega. Deixe uma saída:

- uma etiqueta `manter-ate=2027-01-15`, que o desligador respeita e que **vence**;
- um botão no canal do time para acordar o ambiente;
- um aviso às 19h45: "o teste dorme em 15 minutos".

## Cabe em produção?

Às vezes. O sistema interno do escritório que ninguém usa à noite, sim. A loja, não: ela diminui com [escala](/conceitos/politicas-de-escala-no-auto-scaling), em vez de desligar. E confirme se não há **tarefa da madrugada** morando naquela máquina.

> [!atencao] Dormiu e não acordou
>
> Segunda-feira, 8h, e o teste está morto: no fim de semana alguém mudou o papel da agenda. Coloque uma [fila de mensagens com falha](/conceitos/dead-letter-queue) no agendamento e um alarme às 7h50 que confira se o ambiente responde. Economia que atrasa quinze pessoas em uma hora já virou prejuízo.
