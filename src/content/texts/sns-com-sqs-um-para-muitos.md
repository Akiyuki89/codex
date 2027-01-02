> [!definicao]
>
> Esse desenho, chamado de **fan-out** (leque), junta os dois serviços. O **SNS** copia a mensagem para todos. Cada interessado tem a sua **fila SQS**, que guarda a cópia até ele processar. O primeiro sabe espalhar, mas não guarda. A segunda guarda, mas entrega a um só. Juntos, fazem as duas coisas.

> [!analogia] O comunicado no escaninho
>
> A diretora poderia anunciar no **alto-falante**, e quem faltou não saberia. Poderia pregar **um** papel no mural, e o primeiro que levasse deixaria os outros sem. Então ela tira **uma cópia para cada escaninho**. O professor doente encontra a dele na segunda-feira, e ninguém atrasou ninguém.

```animacao
comunicado-no-escaninho-aws
```

## O desenho

```text pedido pago, três filas
                       ┌─▶ fila estoque  ─▶ baixa o estoque
pagamento ─▶ tópico ───┼─▶ fila recibo   ─▶ manda o e-mail
             pedido-   └─▶ fila painel   ─▶ atualiza os números
             pago
```

Se o serviço de e-mail ficar fora do ar por uma hora, a fila `recibo` cresce. O estoque nem percebe. Quando ele volta, lê o atrasado e segue.

Entrou um quarto interessado, o de pontos de fidelidade? Uma fila a mais, uma assinatura a mais. O código do pagamento **não muda**.

## Criar com Terraform

```hcl main.tf
resource "aws_sns_topic" "pago" {
  name = "pedido-pago"
}

locals {
  interessados = toset(["estoque", "recibo", "painel"])
}

resource "aws_sqs_queue" "fila" {
  for_each                  = local.interessados
  name                      = each.key
  message_retention_seconds = 1209600 # 14 dias
}

resource "aws_sns_topic_subscription" "fila" {
  for_each             = local.interessados
  topic_arn            = aws_sns_topic.pago.arn
  protocol             = "sqs"
  endpoint             = aws_sqs_queue.fila[each.key].arn
  raw_message_delivery = true
}

data "aws_iam_policy_document" "aceita" {
  for_each = local.interessados
  statement {
    actions   = ["sqs:SendMessage"]
    resources = [aws_sqs_queue.fila[each.key].arn]
    principals {
      type        = "Service"
      identifiers = ["sns.amazonaws.com"]
    }
    condition {
      test     = "ArnEquals"
      variable = "aws:SourceArn"
      values   = [aws_sns_topic.pago.arn]
    }
  }
}

resource "aws_sqs_queue_policy" "aceita" {
  for_each  = local.interessados
  queue_url = aws_sqs_queue.fila[each.key].id
  policy    = data.aws_iam_policy_document.aceita[each.key].json
}
```

O resultado:

```text saída
Apply complete! Resources: 10 added, 0 changed, 0 destroyed.
```

São dez recursos: um tópico, três filas, três assinaturas e três políticas.

## A política que todo mundo esquece

Por padrão, **ninguém de fora** põe mensagem na sua fila. Nem o SNS. O último bloco do arquivo diz: "aceito mensagens do serviço SNS, **desde que** venham deste tópico".

Sem ele, a assinatura é criada, o `publish` responde normalmente, e a fila fica **vazia**. O emulador não confere isso. Na AWS, a pista está na métrica `NumberOfNotificationsFailed` do tópico.

A condição com o `SourceArn` importa. Sem ela, qualquer tópico de qualquer conta poderia encher a sua fila.

## Publicar uma vez, ler três

```py leque.py
import boto3, json

sns, sqs = boto3.client("sns"), boto3.client("sqs")
topico = "arn:aws:sns:sa-east-1:123456789012:pedido-pago"
sns.publish(TopicArn=topico, Message=json.dumps({"pedido": "P-1042", "total": 64.9}))

for nome in ("estoque", "recibo", "painel"):
    url = sqs.get_queue_url(QueueName=nome)["QueueUrl"]
    for m in sqs.receive_message(QueueUrl=url)["Messages"]:
        print(f"{nome:8} {m['Body']}")
        sqs.delete_message(QueueUrl=url, ReceiptHandle=m["ReceiptHandle"])
```

O resultado:

```text saída
estoque  {"pedido": "P-1042", "total": 64.9}
recibo   {"pedido": "P-1042", "total": 64.9}
painel   {"pedido": "P-1042", "total": 64.9}
```

Cada fila recebeu a **sua** cópia. Apagar de uma não mexe nas outras. (A saída vem de um [emulador](/conceitos/emular-a-aws-no-computador-com-moto-e-localstack).)

## Entrega crua ou com envelope

Com `raw_message_delivery = true`, a fila recebe exatamente o que você publicou. Sem isso, a mensagem vem **embrulhada**:

```json saída com envelope, só os campos principais
{
  "Type": "Notification",
  "TopicArn": "arn:aws:sns:sa-east-1:123456789012:pedido-pago",
  "Message": "{\"pedido\": \"P-1043\"}",
  "Timestamp": "2027-01-02T07:50:49.377Z"
}
```

O seu JSON virou **texto dentro de JSON**, e é preciso abrir duas vezes. Ligue a entrega crua, a não ser que você precise saber de que tópico veio.

## Uma fila de mortos em cada ponta

Há dois lugares onde a mensagem pode se perder, e cada um tem a sua rede:

| Onde falha | Quem guarda |
|---|---|
| do SNS **para** a fila (política errada, fila apagada) | `redrive_policy` da **assinatura** |
| da fila **para** o seu programa (erro no código) | [`redrive_policy` da **fila**](/conceitos/dead-letter-queue-no-sqs) |

A segunda é indispensável. A primeira é a que quase ninguém tem, e faz falta no dia em que alguém mexe na política.

## Quanto custa

Um milhão de pedidos por mês, três filas. Cada mensagem na fila gasta três pedidos: o SNS que põe, quem lê e quem apaga.

```text 1 milhão de pedidos, três interessados
SNS, publicações               1.000.000 publicações  US$      0,50
filas, 3 pedidos por mensagem     9.000.000 chamadas  US$      3,60
-------------------------------------------------------------------
Total do mês                                          US$      4,10
```

Ler em lotes de dez derruba bem a segunda linha: veja [lotes e custo](/conceitos/long-polling-lotes-e-custo-da-fila-no-sqs).

## Quando não usar

- **Um interessado só.** Mande direto para a fila.
- **A ordem importa** entre todos: use tópico FIFO com filas FIFO, e aceite menos velocidade.
- **Você precisa repetir o passado** para um sistema novo. A fila de quem chega hoje nasce vazia. Veja [arquivar e repetir](/conceitos/arquivar-e-repetir-eventos-no-eventbridge) ou um [stream](/conceitos/amazon-kinesis-data-streams).

> [!atencao] Três sistemas lendo a mesma fila
>
> Alguém economiza e põe o estoque, o recibo e o painel para ler **uma** fila só. Cada mensagem vai para **um** deles, ao acaso. Um terço dos recibos sai, um terço do estoque baixa. Uma fila é de **um** interessado. Três cópias do **mesmo** programa podem dividir uma fila; três programas diferentes, não.
