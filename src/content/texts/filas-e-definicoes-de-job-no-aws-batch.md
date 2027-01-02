> [!definicao]
>
> O **AWS Batch** roda trabalhos que têm **começo e fim**: fechar o mês, converter vídeos, treinar um modelo, gerar mil relatórios. Você manda para uma **fila**. Ele liga as máquinas necessárias, roda cada um em um contêiner e desliga tudo quando a fila esvazia.

> [!analogia] A gráfica da madrugada
>
> Os clientes deixam pedidos no balcão o dia todo. À noite, o encarregado olha a **pilha**, vê quantas máquinas ligar e distribui. Convite de casamento passa na frente de panfleto. Uma máquina enguiçou? Aquele pedido **volta para a pilha**. Às cinco, a pilha acabou, e ele apaga a luz. Ninguém pagou máquina parada à tarde.

```animacao
grafica-da-madrugada-aws
```

## As três peças

```arvore
batch
├── ambiente # onde roda: Fargate, EC2, Managed Instances ou EKS, e o teto de vCPUs
├── fila # a ordem, com prioridade
└── definição-de-job # a receita de um trabalho
```

Uma fila pode usar até três ambientes, em ordem. O arranjo comum é Spot primeiro, e o normal como reserva.

## Montar

```json fechamento.json
{
  "jobDefinitionName": "quitanda-fechamento",
  "type": "container",
  "platformCapabilities": ["FARGATE"],
  "timeout": { "attemptDurationSeconds": 3600 },
  "retryStrategy": {
    "attempts": 3,
    "evaluateOnExit": [
      { "onStatusReason": "Task failed to start", "action": "RETRY" },
      { "onExitCode": "75", "action": "RETRY" },
      { "onReason": "*", "action": "EXIT" }
    ]
  },
  "containerProperties": {
    "image": "123456789012.dkr.ecr.sa-east-1.amazonaws.com/quitanda/fechamento:2.1.0",
    "command": ["python", "fechar.py", "Ref::mes"],
    "resourceRequirements": [
      { "type": "VCPU", "value": "1" },
      { "type": "MEMORY", "value": "2048" }
    ],
    "runtimePlatform": { "cpuArchitecture": "ARM64", "operatingSystemFamily": "LINUX" },
    "executionRoleArn": "arn:aws:iam::123456789012:role/quitanda-execucao",
    "jobRoleArn": "arn:aws:iam::123456789012:role/quitanda-fechamento"
  }
}
```

O `Ref::mes` é um espaço a preencher na hora de pedir. Os [dois papéis](/conceitos/cluster-task-definition-e-service-no-ecs) são os mesmos do ECS, que é quem roda o contêiner por baixo.

```bash montar.sh
REDES=$(aws ec2 describe-subnets --query 'Subnets[].SubnetId' --output text | tr '\t' ',')
GRUPO=$(aws ec2 describe-security-groups --query 'SecurityGroups[0].GroupId' --output text)

aws batch create-compute-environment --compute-environment-name noite --type MANAGED \
  --service-role arn:aws:iam::123456789012:role/quitanda-batch \
  --compute-resources \
    "type=FARGATE_SPOT,maxvCpus=16,subnets=[$REDES],securityGroupIds=[$GRUPO]" >/dev/null

aws batch create-job-queue --job-queue-name noite --state ENABLED --priority 10 \
  --compute-environment-order order=1,computeEnvironment=noite >/dev/null

aws batch register-job-definition --cli-input-json file://fechamento.json \
  --query '[jobDefinitionName,revision]' --output text
aws batch describe-job-queues --query 'jobQueues[].[jobQueueName,state,priority]' --output text
```

```text saída
quitanda-fechamento	1
noite	ENABLED	10
```

O cadastro foi feito em um [emulador](/conceitos/emular-a-aws-no-computador-com-moto-e-localstack), e nenhum trabalho rodou aqui. Para pedir, na AWS:

```bash
aws batch submit-job --job-name fechar-dezembro --job-queue noite \
  --job-definition quitanda-fechamento --parameters mes=2026-12
```

## Mil tarefas com um pedido

O fechamento de 1.000 lojas não são mil comandos. É **um** array job de tamanho 1.000. Cada cópia recebe o seu número em uma variável, e com ele descobre o que fazer:

```py fechar.py
import os, sys

LOJAS = [f"loja-{i:04d}" for i in range(1000)]
POR_TAREFA = 50

n = int(os.environ["AWS_BATCH_JOB_ARRAY_INDEX"])
minhas = LOJAS[n * POR_TAREFA : (n + 1) * POR_TAREFA]
print(f"tarefa {n}, mês {sys.argv[1]}: de {minhas[0]} até {minhas[-1]}")
```

```text As tarefas 0, 1 e 19, rodadas aqui à mão
tarefa 0, mês 2026-12: de loja-0000 até loja-0049
tarefa 1, mês 2026-12: de loja-0050 até loja-0099
tarefa 19, mês 2026-12: de loja-0950 até loja-0999
```

Com 50 lojas por tarefa, são 20 tarefas e não 1.000. Cada tarefa gasta quase um minuto só para nascer. Trabalho de três segundos por loja não compensa uma máquina para cada uma: junte até dar **alguns minutos**.

Um job pode esperar outro: `--depends-on jobId=…`. É assim que o relatório geral só começa quando as vinte terminaram. Fluxo com muitos passos e decisões fica melhor no [Step Functions](/conceitos/desenhar-um-fluxo-de-estados-no-step-functions), que sabe chamar o Batch e esperar.

## A vida de um job

**Os estados**

```fluxo
SUBMITTED | chegou
PENDING | espera outro job do qual depende
RUNNABLE | pronto, esperando lugar
STARTING | máquina achada, baixando a imagem
RUNNING | trabalhando
SUCCEEDED ou FAILED | o código de saída decide: 0 é sucesso
```

**Parado em RUNNABLE para sempre** é a reclamação número um, e não há mensagem de erro. Confira nesta ordem:

| Causa | Sinal |
| --- | --- |
| O job pede mais do que o ambiente tem | 32 vCPUs pedidas, `maxvCpus` em 16 |
| Sem caminho para o [ECR](/conceitos/enviar-e-baixar-imagens-no-ecr) | Sub-rede privada sem NAT nem endpoint |
| Papel da instância errado, no modo EC2 | A máquina liga e não aparece no cluster |
| Não há Spot daquele tipo agora | Aceite mais tipos, ou use o ambiente de reserva |
| A cota de vCPUs da conta acabou | O pedido de máquinas é recusado |

O `describe-job-queues` e os eventos da fila mostram o motivo de o primeiro da fila estar preso.

## Repetir só o que vale

O bloco `evaluateOnExit` do exemplo separa os casos. Falha ao ligar: tenta de novo. Código 75, que **nós** escolhemos para "o banco estava fora": tenta de novo. O resto é defeito no programa, e repetir três vezes só cobra três vezes.

Repetir obriga a uma pergunta: o que acontece se a tarefa morrer na metade e começar outra vez? Grave o resultado de cada loja com um nome fixo, e o segundo cálculo **substitui** o primeiro, em vez de somar. No [Spot](/conceitos/instancias-spot-na-aws), a interrupção faz parte do acordo.

## A conta

Vinte tarefas de 1 vCPU e 2 GB, dez minutos cada, toda noite:

```text O mês inteiro, no Fargate comum
Fargate, CPU (ARM)      100,00 vCPU-hora  US$      5,57
Fargate, memória (ARM)    200,00 GB-hora  US$      1,22
-------------------------------------------------------
Total do mês                              US$      6,79
```

Preços de São Paulo em 1º de janeiro de 2027. O mesmo trabalho em Spot sai por uma fração, que varia com o dia.

> [!nao] O teto é a sua proteção
>
> O `maxvCpus` limita quantas máquinas existem ao mesmo tempo. Um erro que envia 50 mil jobs fica esperando na fila, em vez de virar 50 mil vCPUs cobradas.

> [!atencao] Ponha um tempo limite em todo job
>
> Sem `timeout`, um laço infinito roda até alguém olhar a fatura. Use três vezes a duração normal, e um [alarme](/conceitos/alarmes-do-cloudwatch) para jobs que falham.
