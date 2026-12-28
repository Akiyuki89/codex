> [!definicao]
>
> Uma função é **idempotente** quando rodar duas vezes dá o mesmo resultado que rodar uma. Numa fila que entrega **pelo menos uma vez**, isso é obrigação.

> [!analogia] A vacina do cachorro
>
> O lembrete da vacina chegou para o pai e para a filha. Os dois levam o cachorro, um de manhã e outro à tarde. A veterinária abre a **carteirinha**, vê o carimbo e manda o segundo para casa. O lembrete pode repetir à vontade, porque quem decide é o carimbo.

```animacao
vacina-do-cachorro-aws
```

## Por que uma fila no meio

O S3 consegue chamar a Lambda direto. Pusemos o SQS entre os dois por três motivos:

- **Pico.** Depois de um casamento, trezentos convidados enviam juntos. A fila cresce, e as funções trabalham no ritmo combinado.
- **Falha.** Se algo cair, o aviso continua guardado e volta depois.
- **Vista.** O tamanho da fila e a idade do aviso mais velho dizem, num número, se o sistema está dando conta.

## A função

```ts src/lambdas/processar.ts
import { DynamoDBClient } from '@aws-sdk/client-dynamodb'
import { S3Client } from '@aws-sdk/client-s3'
import { DynamoDBDocumentClient } from '@aws-sdk/lib-dynamodb'
import type { S3Event, SQSBatchResponse, SQSEvent } from 'aws-lambda'
import { type Desfecho, processarFoto } from '../aplicacao/galeria.ts'
import { armazemS3 } from '../infra/armazem-s3.ts'
import { catalogoDynamo } from '../infra/catalogo-dynamodb.ts'
import { estudioSharp } from '../infra/estudio-sharp.ts'

const { TABELA = '', BALDE_ORIGINAIS = '', BALDE_PRONTAS = '' } = process.env
const FOLGA_MS = 10_000

// Fora da função: a mesma cópia da Lambda atende muitos lotes, e as conexões ficam abertas.
const pecas = {
  catalogo: catalogoDynamo(DynamoDBDocumentClient.from(new DynamoDBClient({})), TABELA),
  armazem: armazemS3(new S3Client({ forcePathStyle: process.env.S3_POR_CAMINHO === 'sim' }), {
    originais: BALDE_ORIGINAIS,
    prontas: BALDE_PRONTAS,
  }),
  estudio: estudioSharp,
}

/** O aviso do S3 traz a chave no formato de endereço da internet: espaço vira +, acento vira %C3. */
const chavesDoAviso = (corpo: string) =>
  ((JSON.parse(corpo) as Partial<S3Event>).Records ?? []).map((r) =>
    decodeURIComponent(r.s3.object.key.replaceAll('+', ' ')),
  )

export const criarFuncao =
  (processar: (chave: string) => Promise<Desfecho>) =>
  async (lote: SQSEvent, contexto: { getRemainingTimeInMillis(): number }): Promise<SQSBatchResponse> => {
    const falhas: string[] = []
    for (const aviso of lote.Records) {
      if (contexto.getRemainingTimeInMillis() < FOLGA_MS) {
        falhas.push(aviso.messageId) // sem tempo para mais uma: devolve à fila em vez de morrer no meio
        continue
      }
      const inicio = performance.now()
      try {
        for (const chave of chavesDoAviso(aviso.body)) {
          const desfecho = await processar(chave)
          console.log(JSON.stringify({ chave, desfecho, ms: Math.round(performance.now() - inicio) }))
        }
      } catch (erro) {
        console.error(JSON.stringify({ aviso: aviso.messageId, erro: String(erro) }))
        falhas.push(aviso.messageId)
      }
    }
    return { batchItemFailures: falhas.map((itemIdentifier) => ({ itemIdentifier })) }
  }

export const handler = criarFuncao((chave) => processarFoto(pecas, chave))
```

Quatro cuidados que parecem detalhe:

1. **A chave vem codificada.** No aviso do S3, espaço vira `+` e acento vira `%C3%A9`. Sem traduzir, a foto "não existe".
2. **O primeiro aviso é um teste.** Quando a notificação é ligada, o S3 manda uma mensagem sem foto nenhuma. No laboratório, ela derrubou a nossa contagem.
3. **A folga de dez segundos.** Se o tempo da função está acabando, ela devolve o resto do lote em vez de morrer no meio.
4. **A resposta parcial.** `batchItemFailures` diz quais avisos falharam. Os outros são apagados.

## Só um vence

Dois avisos da mesma foto podem chegar **ao mesmo tempo**, em duas cópias da função. Conferir o estado antes de começar não basta, porque as duas leem `esperando`. A decisão final fica no banco:

```ts src/infra/catalogo-dynamodb.ts (trecho)
async concluir({ dono, album, id }, resultado) {
  const campos = Object.entries(resultado)
  try {
    await banco.send(
      new UpdateCommand({
        TableName: tabela,
        Key: chave(dono, album, id),
        UpdateExpression: `SET ${campos.map(([nome]) => `#${nome} = :${nome}`).join(', ')} REMOVE vence`,
        ConditionExpression: '#estado = :esperando',
        ExpressionAttributeNames: Object.fromEntries(campos.map(([nome]) => [`#${nome}`, nome])),
        ExpressionAttributeValues: {
          ':esperando': 'esperando',
          ...Object.fromEntries(campos.map(([nome, valor]) => [`:${nome}`, valor])),
        },
      }),
    )
    return true
  } catch (erro) {
    if (erro instanceof ConditionalCheckFailedException) return false
    throw erro
  }
},
```

A `ConditionExpression` é conferida dentro do DynamoDB, no instante da gravação. No emulador, disparamos vinte chamadas juntas para a mesma foto. Uma respondeu que sim, e dezenove, que não.

As duas funções podem ter reduzido a foto, e isso é trabalho perdido. Só que as cópias têm o mesmo nome e o mesmo conteúdo, então a segunda gravação não estraga nada.

## Baldes, fila e tabela

```hcl infra/nucleo/main.tf
terraform {
  required_providers {
    aws = {
      source  = "hashicorp/aws"
      version = "~> 6.75"
    }
  }
}

variable "nome" { type = string }
variable "site" {
  type        = string
  description = "De onde o navegador envia as fotos, como https://galeria.example"
}

# Dois baldes. Se a cópia pronta caísse no balde das originais, ela geraria outro aviso, sem fim.
resource "aws_s3_bucket" "originais" {
  bucket_prefix = "${var.nome}-originais-"
}

resource "aws_s3_bucket" "prontas" {
  bucket_prefix = "${var.nome}-prontas-"
}

resource "aws_s3_bucket_public_access_block" "fechado" {
  for_each                = { originais = aws_s3_bucket.originais.id, prontas = aws_s3_bucket.prontas.id }
  bucket                  = each.value
  block_public_acls       = true
  block_public_policy     = true
  ignore_public_acls      = true
  restrict_public_buckets = true
}

resource "aws_s3_bucket_cors_configuration" "envio" {
  bucket = aws_s3_bucket.originais.id
  cors_rule {
    allowed_origins = [var.site]
    allowed_methods = ["POST"]
    max_age_seconds = 3600
  }
}

resource "aws_s3_bucket_lifecycle_configuration" "originais" {
  bucket = aws_s3_bucket.originais.id
  rule {
    id     = "original-quase-nunca-e-aberta"
    status = "Enabled"
    filter {}
    transition {
      days          = 30
      storage_class = "GLACIER_IR"
    }
  }
}

resource "aws_sqs_queue" "sobras" {
  name                      = "${var.nome}-sobras"
  message_retention_seconds = 14 * 24 * 60 * 60
}

resource "aws_sqs_queue" "fotos" {
  name                       = "${var.nome}-fotos"
  visibility_timeout_seconds = 360 # seis vezes o tempo máximo da função, como a AWS recomenda
  redrive_policy = jsonencode({
    deadLetterTargetArn = aws_sqs_queue.sobras.arn
    maxReceiveCount     = 5
  })
}

data "aws_caller_identity" "conta" {}

data "aws_iam_policy_document" "s3_avisa" {
  statement {
    actions   = ["sqs:SendMessage"]
    resources = [aws_sqs_queue.fotos.arn]
    principals {
      type        = "Service"
      identifiers = ["s3.amazonaws.com"]
    }
    # Só este balde, e só desta conta. Sem isto, o balde de um estranho poderia escrever na fila.
    condition {
      test     = "ArnEquals"
      variable = "aws:SourceArn"
      values   = [aws_s3_bucket.originais.arn]
    }
    condition {
      test     = "StringEquals"
      variable = "aws:SourceAccount"
      values   = [data.aws_caller_identity.conta.account_id]
    }
  }
}

resource "aws_sqs_queue_policy" "s3_avisa" {
  queue_url = aws_sqs_queue.fotos.url
  policy    = data.aws_iam_policy_document.s3_avisa.json
}

resource "aws_s3_bucket_notification" "chegou" {
  bucket     = aws_s3_bucket.originais.id
  depends_on = [aws_sqs_queue_policy.s3_avisa]
  queue {
    queue_arn     = aws_sqs_queue.fotos.arn
    events        = ["s3:ObjectCreated:*"]
    filter_prefix = "originais/"
  }
}

resource "aws_dynamodb_table" "fotos" {
  name                        = "${var.nome}-fotos"
  billing_mode                = "PAY_PER_REQUEST"
  hash_key                    = "pk"
  range_key                   = "sk"
  deletion_protection_enabled = true
  attribute {
    name = "pk"
    type = "S"
  }
  attribute {
    name = "sk"
    type = "S"
  }
  ttl {
    attribute_name = "vence"
    enabled        = true
  }
  point_in_time_recovery {
    enabled = true
  }
}

output "pecas" {
  value = {
    originais     = aws_s3_bucket.originais.id
    originais_arn = aws_s3_bucket.originais.arn
    prontas       = aws_s3_bucket.prontas.id
    prontas_arn   = aws_s3_bucket.prontas.arn
    prontas_porta = aws_s3_bucket.prontas.bucket_regional_domain_name
    fila          = aws_sqs_queue.fotos.url
    fila_nome     = aws_sqs_queue.fotos.name
    fila_arn      = aws_sqs_queue.fotos.arn
    sobras        = aws_sqs_queue.sobras.url
    sobras_nome   = aws_sqs_queue.sobras.name
    tabela        = aws_dynamodb_table.fotos.name
    tabela_arn    = aws_dynamodb_table.fotos.arn
  }
}

output "espera_da_fila" {
  value = aws_sqs_queue.fotos.visibility_timeout_seconds
}
```

O que olhar aqui:

| Trecho | Por quê |
| --- | --- |
| Dois baldes | Uma cópia gravada no balde das originais geraria outro aviso, e outro, sem fim |
| `visibility_timeout_seconds = 360` | Enquanto uma função trabalha, o aviso fica escondido das outras |
| `maxReceiveCount = 5` | Depois de cinco tentativas, o aviso vai para a fila de **sobras** |
| Condição na política da fila | Só o nosso balde escreve nela |
| `GLACIER_IR` depois de 30 dias | A original quase nunca é aberta, e guardá-la ali custa bem menos |
| `deletion_protection_enabled` | Ninguém apaga a tabela por engano |

## A fila de sobras

Uma foto vai para lá quando cinco tentativas falharam. O texto que finge ser foto **não** vai: ele é recusado na primeira. Assim, tudo o que aparece nas sobras é problema nosso, e merece um alarme já na primeira mensagem:

```hcl infra/alarmes.tf
resource "aws_sns_topic" "plantao" {
  name = "${var.nome}-plantao"
}

resource "aws_cloudwatch_metric_alarm" "sobras" {
  alarm_name          = "${var.nome}-foto-que-ninguem-conseguiu-abrir"
  namespace           = "AWS/SQS"
  metric_name         = "ApproximateNumberOfMessagesVisible"
  dimensions          = { QueueName = module.nucleo.pecas.sobras_nome }
  statistic           = "Maximum"
  comparison_operator = "GreaterThanThreshold"
  threshold           = 0
  period              = 60
  evaluation_periods  = 1
  alarm_actions       = [aws_sns_topic.plantao.arn]
}

resource "aws_cloudwatch_metric_alarm" "espera" {
  alarm_name          = "${var.nome}-fila-parada"
  namespace           = "AWS/SQS"
  metric_name         = "ApproximateAgeOfOldestMessage"
  dimensions          = { QueueName = module.nucleo.pecas.fila_nome }
  statistic           = "Maximum"
  comparison_operator = "GreaterThanThreshold"
  threshold           = 600 # dez minutos esperando já é gente reclamando
  period              = 60
  evaluation_periods  = 5
  alarm_actions       = [aws_sns_topic.plantao.arn]
}
```

Depois de corrigir a causa, a AWS sabe devolver as mensagens das sobras à fila principal. A operação se chama *redrive* e está no console do SQS.

> [!nao] Esquecer o `ReportBatchItemFailures`
>
> A função devolve a lista de falhas certinha, mas a ligação com a fila não foi avisada de que ela existe. A AWS ignora a resposta, considera o lote inteiro um sucesso e **apaga os avisos que falharam**. A foto some sem erro nenhum. Por isso há um teste só para essa linha do Terraform.

> [!atencao] Pelo menos uma vez, e não exatamente uma
>
> Existem filas FIFO, que evitam repetição por cinco minutos. O S3 não avisa esse tipo de fila diretamente, e ela não resolve o caso inteiro: a função ainda pode gravar e cair antes de apagar o aviso. O carimbo no banco funciona com **qualquer** fila, e continua funcionando se você trocar de nuvem.
