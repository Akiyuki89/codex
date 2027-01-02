> [!definicao]
>
> Um [serviço do ECS](/conceitos/cluster-task-definition-e-service-no-ecs) mantém tarefas ligadas para sempre. Mas fechar o caixa às três da manhã, atualizar o banco ou gerar um relatório são trabalhos com **fim**. Para eles existe a tarefa **avulsa**: liga, faz e desliga. Com uma agenda na frente, vira tarefa **agendada**.

> [!analogia] A faxina do escritório
>
> O escritório não mantém a equipe de limpeza sentada o dia todo. Ela **vem às 22h**, limpa e vai embora, e recebe por aquelas duas horas. Só que ninguém está lá às 22h para ver. Se a chave não abriu a porta, o escritório amanhece sujo, e a culpa parece ser da faxina. Por isso há um **livro de visitas** na entrada, e alguém o confere de manhã.

```animacao
faxina-do-escritorio-aws
```

## Uma vez só

```bash
aws ecs run-task --cluster quitanda --launch-type FARGATE \
  --task-definition quitanda-api:42 \
  --network-configuration "awsvpcConfiguration={subnets=[subnet-a1],securityGroups=[sg-db]}" \
  --overrides '{"containerOverrides":[{"name":"api","command":["node","migrar.js"]}]}' \
  --started-by publicacao-1.5.0
```

O `--overrides` troca o comando e as variáveis **desta vez**. A imagem é a mesma do site: o programa que migra o banco é exatamente o da versão que vai entrar.

Esperar e conferir, dentro do CI:

```bash migrar.sh
TAREFA=$(aws ecs run-task … --query 'tasks[0].taskArn' --output text)
aws ecs wait tasks-stopped --cluster quitanda --tasks "$TAREFA"

CODIGO=$(aws ecs describe-tasks --cluster quitanda --tasks "$TAREFA" \
  --query 'tasks[0].containers[0].exitCode' --output text)
[ "$CODIGO" = "0" ] || { echo "a migração falhou com $CODIGO"; exit 1; }
```

O `wait` só espera **parar**. Ele não sabe se deu certo. Sem as duas últimas linhas, o CI fica verde com a migração quebrada. E `exitCode` vazio (`None`) quer dizer que o contêiner nem ligou: o `!= 0` pega esse caso também. Estes dois blocos são para a sua conta, porque o [emulador](/conceitos/emular-a-aws-no-computador-com-moto-e-localstack) não roda tarefas.

## Toda madrugada

O [EventBridge Scheduler](/conceitos/scheduler-tarefas-com-hora-marcada-no-eventbridge) chama o `run-task` para você:

```json alvo.json
{
  "Arn": "arn:aws:ecs:sa-east-1:123456789012:cluster/quitanda",
  "RoleArn": "arn:aws:iam::123456789012:role/quitanda-agenda",
  "EcsParameters": {
    "TaskDefinitionArn": "arn:aws:ecs:sa-east-1:123456789012:task-definition/quitanda-fechamento",
    "LaunchType": "FARGATE",
    "TaskCount": 1,
    "NetworkConfiguration": {
      "awsvpcConfiguration": { "Subnets": ["subnet-a1", "subnet-b1"], "AssignPublicIp": "DISABLED" }
    }
  },
  "Input": "{\"containerOverrides\":[{\"name\":\"fechamento\",\"command\":[\"python\",\"fechar.py\"]}]}",
  "RetryPolicy": { "MaximumRetryAttempts": 3, "MaximumEventAgeInSeconds": 3600 },
  "DeadLetterConfig": { "Arn": "arn:aws:sqs:sa-east-1:123456789012:agenda-falhas" }
}
```

```bash agendar.sh
aws scheduler create-schedule --name fechar-caixa \
  --schedule-expression 'cron(0 3 * * ? *)' \
  --schedule-expression-timezone America/Sao_Paulo \
  --flexible-time-window Mode=OFF \
  --target file://alvo.json >/dev/null

aws scheduler get-schedule --name fechar-caixa \
  --query '[ScheduleExpression,ScheduleExpressionTimezone,State]' --output text
```

```text saída
cron(0 3 * * ? *)	America/Sao_Paulo	ENABLED
```

O ARN da receita está **sem número de revisão**: a agenda usa sempre a mais nova. O padrão do fuso é UTC. Sem a linha do fuso, "três da manhã" vira meia-noite no Brasil.

O `cron` da AWS tem seis campos, e um deles precisa ser `?`. O de Linux tem cinco, e copiado direto é recusado.

## O papel da agenda

Três permissões, e o erro mais silencioso desta página está na segunda:

```json papel-da-agenda.json
{
  "Version": "2012-10-17",
  "Statement": [
    {
      "Effect": "Allow",
      "Action": "ecs:RunTask",
      "Resource": "arn:aws:ecs:sa-east-1:123456789012:task-definition/quitanda-fechamento:*",
      "Condition": {
        "ArnEquals": { "ecs:cluster": "arn:aws:ecs:sa-east-1:123456789012:cluster/quitanda" }
      }
    },
    {
      "Effect": "Allow",
      "Action": "iam:PassRole",
      "Resource": [
        "arn:aws:iam::123456789012:role/quitanda-execucao",
        "arn:aws:iam::123456789012:role/quitanda-fechamento"
      ],
      "Condition": { "StringEquals": { "iam:PassedToService": "ecs-tasks.amazonaws.com" } }
    },
    {
      "Effect": "Allow",
      "Action": "sqs:SendMessage",
      "Resource": "arn:aws:sqs:sa-east-1:123456789012:agenda-falhas"
    }
  ]
}
```

Sem o [PassRole](/conceitos/papeis-para-ec2-ecs-e-lambda), a agenda dispara na hora certa, o ECS recusa, e **nada** aparece na lista de tarefas. Só a fila de falhas conta.

## Duas falhas diferentes

| | A tarefa não ligou | Ligou e falhou |
| --- | --- | --- |
| Exemplo | Permissão, sub-rede errada, cota | O programa saiu com código 1 |
| Quem tenta de novo | O Scheduler, pelo `RetryPolicy` | **Ninguém** |
| Onde aparece | Na fila de falhas | Em um evento do ECS, se você escutar |

A segunda coluna precisa deste filtro no EventBridge, com um [aviso por e-mail](/conceitos/topicos-e-assinaturas-no-sns) na ponta:

```json parou-mal.json
{
  "source": ["aws.ecs"],
  "detail-type": ["ECS Task State Change"],
  "detail": {
    "clusterArn": ["arn:aws:ecs:sa-east-1:123456789012:cluster/quitanda"],
    "lastStatus": ["STOPPED"],
    "startedBy": [{ "prefix": "chronos-schedule/" }],
    "containers": { "exitCode": [{ "anything-but": 0 }] }
  }
}
```

E falta a terceira falha, a pior: **não rodou, e ninguém sabe**. Para essa, o próprio programa publica uma métrica ao terminar, e um [alarme](/conceitos/alarmes-do-cloudwatch) toca quando ela **não** aparece em 26 horas.

## Duas ao mesmo tempo

A de ontem ainda não terminou, e a de hoje começou. O ECS não impede. Uma trava com condição resolve: a primeira grava, e a segunda encontra gravado.

```bash trava.sh
pegar() {
  aws dynamodb put-item --table-name travas \
    --item '{"id":{"S":"fechar-caixa-2027-01-02"},"quem":{"S":"'$1'"}}' \
    --condition-expression 'attribute_not_exists(id)' 2>&1 | grep -o 'ConditionalCheckFailed[A-Za-z]*' \
    || echo "$1 pegou a trava e vai trabalhar"
}
pegar tarefa-a
pegar tarefa-b
```

```text saída
tarefa-a pegou a trava e vai trabalhar
ConditionalCheckFailedException
```

O nome da trava leva a **data**. Assim ela também impede que o caixa do mesmo dia seja fechado duas vezes, mesmo se alguém rodar à mão.

## Quanto custa

Um fechamento de 20 minutos por noite, com 1 vCPU e 2 GB:

```text Trinta noites
Fargate, CPU (ARM)      10 vCPU-hora  US$      0,56
Fargate, memória (ARM)    20 GB-hora  US$      0,12
---------------------------------------------------
Total do mês                          US$      0,68
```

Um servidor ligado o mês todo só para o cron custaria dezenas de vezes isso. O mínimo cobrado por tarefa é de um minuto. Preços de São Paulo em 1º de janeiro de 2027.

```ramos
Agenda, e quem executa?
Até poucos minutos, código pequeno -> Lambda
Mais longo, ou a mesma imagem do site -> Tarefa do ECS
Centenas em paralelo, com fila -> AWS Batch
Vários passos dependentes -> Step Functions chamando tarefas do ECS
```

> [!nao] O contêiner que não termina
>
> A tarefa acaba quando o contêiner essencial sai. Um coletor de registros marcado como essencial mantém a tarefa viva depois que o trabalho acabou, e cobrando. Marque-o com `essential: false`.

> [!atencao] Migração na publicação, e não no início do programa
>
> Se cada cópia roda a migração ao ligar, três cópias tentam mudar o banco ao mesmo tempo. Uma tarefa avulsa, antes, roda uma vez e para tudo se falhar.
