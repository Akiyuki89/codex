> [!definicao]
>
> Algumas mensagens **nunca** vão dar certo: o JSON veio quebrado, o cliente foi apagado. Sem cuidado, elas voltam para a fila para sempre. A **dead-letter queue** (DLQ, fila de mortos) é uma fila comum que recebe as que falharam **N vezes**. O resto anda, e as problemáticas esperam uma pessoa.

> [!analogia] A mesa do "resolver depois"
>
> Na quitanda, há uma encomenda com o endereço ilegível. O entregador tenta uma vez, duas, três. Na terceira, põe na **mesa do "resolver depois"** e segue com as outras. Ninguém jogou fora. Mas a mesa só funciona se alguém **olhar para ela** todo dia. Senão, vira um monte de caixas esquecidas.

```animacao
mesa-do-resolver-depois-aws
```

## Ligar

A DLQ é uma fila comum. O que a torna especial é a outra fila **apontar** para ela:

```hcl main.tf
resource "aws_sqs_queue" "notas_dlq" {
  name                      = "notas-dlq"
  message_retention_seconds = 1209600 # 14 dias, o máximo
}

resource "aws_sqs_queue" "notas" {
  name                       = "notas"
  visibility_timeout_seconds = 60
  message_retention_seconds  = 345600 # 4 dias
  redrive_policy = jsonencode({
    deadLetterTargetArn = aws_sqs_queue.notas_dlq.arn
    maxReceiveCount     = 3
  })
}

resource "aws_sqs_queue_redrive_allow_policy" "so_notas" {
  queue_url = aws_sqs_queue.notas_dlq.id
  redrive_allow_policy = jsonencode({
    redrivePermission = "byQueue"
    sourceQueueArns   = [aws_sqs_queue.notas.arn]
  })
}

resource "aws_cloudwatch_metric_alarm" "tem_morto" {
  alarm_name          = "notas-dlq-nao-vazia"
  namespace           = "AWS/SQS"
  metric_name         = "ApproximateNumberOfMessagesVisible"
  dimensions          = { QueueName = aws_sqs_queue.notas_dlq.name }
  statistic           = "Maximum"
  period              = 60
  evaluation_periods  = 1
  threshold           = 0
  comparison_operator = "GreaterThanThreshold"
  alarm_actions       = [] # o tópico que avisa a equipe
}
```

O resultado:

```text saída
Success! The configuration is valid.
```

O último bloco é tão importante quanto o primeiro. **Uma** mensagem na DLQ já merece um aviso.

## Ver a terceira tentativa

Mesmo desenho, com três tentativas e um trabalho que sempre falha:

```bash tentar.sh
DLQ=arn:aws:sqs:sa-east-1:123456789012:notas-dlq
aws sqs create-queue --queue-name notas-dlq >/dev/null
URL=$(aws sqs create-queue --queue-name notas --query QueueUrl --output text --attributes \
  '{"VisibilityTimeout":"0","RedrivePolicy":"{\"deadLetterTargetArn\":\"'$DLQ'\",\"maxReceiveCount\":\"3\"}"}')

aws sqs send-message --queue-url $URL --message-body '{"pedido": "P-1042", "cpf": null}' >/dev/null

for i in 1 2 3 4; do
  lida=$(aws sqs receive-message --queue-url $URL --query 'Messages[0].Body' --output text)
  echo "leitura $i: $lida"          # lê, falha e não apaga
done
echo "na fila de mortos: $(aws sqs get-queue-attributes --queue-url $URL-dlq \
  --attribute-names ApproximateNumberOfMessages \
  --query Attributes.ApproximateNumberOfMessages --output text)"
```

```text saída
leitura 1: {"pedido": "P-1042", "cpf": null}
leitura 2: {"pedido": "P-1042", "cpf": null}
leitura 3: {"pedido": "P-1042", "cpf": null}
leitura 4: None
na fila de mortos: 1
```

Três leituras, três falhas. Na quarta, o SQS não entregou: **moveu**. Repare que quem conta são as **leituras**, e não os erros. O SQS não sabe se deu erro. Ele só vê que você leu e não apagou.

## Devolver depois de consertar

Você achou o problema e publicou a correção. As mensagens voltam para a fila de origem com um comando:

```bash devolver.sh
aws sqs start-message-move-task \
  --source-arn arn:aws:sqs:sa-east-1:123456789012:notas-dlq >/dev/null
sleep 1
aws sqs list-message-move-tasks \
  --source-arn arn:aws:sqs:sa-east-1:123456789012:notas-dlq \
  --query 'Results[].[Status,ApproximateNumberOfMessagesMoved]' --output text
```

```text saída
COMPLETED	1
```

`MaxNumberOfMessagesPerSecond` controla a velocidade. Use, se forem milhares, para não afogar quem vai processar. (As duas saídas vêm de um [emulador](/conceitos/emular-a-aws-no-computador-com-moto-e-localstack).)

## Quantas tentativas?

| `maxReceiveCount` | Quando |
|---|---|
| 1 | tentar de novo é perigoso, como uma cobrança sem proteção |
| **3 a 5** | o comum |
| 10 ou mais | o outro lado cai por minutos, e o prazo entre tentativas é curto |

O que conta é o **tempo total**: cinco tentativas com prazo de 60 segundos dão cinco minutos. Se o sistema de notas costuma cair por uma hora, todas vão morrer. Aumente o [prazo](/conceitos/visibility-timeout-no-sqs), e não só o número.

Um erro de **rede** passa com o tempo. Um JSON quebrado, não. Se o seu código reconhece o segundo tipo, mande direto para a DLQ com uma explicação, e apague da fila.

## Regras que pegam

- A DLQ fica na **mesma conta e região** da fila.
- DLQ de uma fila FIFO precisa ser **FIFO** também.
- Na standard, a idade da mensagem **continua contando** do primeiro envio. Passou três dias na fila? Com quatro dias de guarda na DLQ, ela some em um. Por isso, a DLQ tem sempre o prazo **maior**.
- Uma DLQ para **cada** fila. Misturar várias deixa você sem saber de onde veio.

## Quanto custa

Nada, enquanto está vazia. Mover uma mensagem para lá é por conta da AWS. Você paga as leituras quando for investigar.

## Quando não usar

Em uma FIFO em que a **ordem é sagrada**, tirar uma mensagem do meio quebra a sequência: o saque passa, e o depósito ficou na mesa. Nesse caso, pode ser melhor **parar** aquele grupo e chamar alguém.

> [!atencao] A DLQ que ninguém abriu
>
> Em toda empresa há uma fila de mortos com 48 mil mensagens de dois anos atrás. Cada uma é um cliente que não recebeu algo. Três coisas evitam isso: um alarme em **uma** mensagem, uma pessoa com o nome escrito no alarme e um jeito já testado de devolver.
