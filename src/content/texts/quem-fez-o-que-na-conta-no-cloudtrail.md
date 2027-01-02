> [!definicao]
>
> Na AWS, tudo passa por uma **chamada de API**: o clique no console, o comando no terminal, o Terraform, o serviço que age sozinho. O **AWS CloudTrail** anota essas chamadas: quem fez, o que pediu, a que horas, de qual endereço e se foi aceito. É a resposta para "quem apagou isso?".

> [!analogia] O livro das chaves
>
> No escritório há um quadro com chaves e, embaixo, um **livro**. Pegou a chave do depósito? Nome, hora, qual chave. O livro não impede ninguém de entrar. Mas quando some uma caixa, a conversa muda de "deve ter sido alguém" para "às 18h40, a chave estava com o Rui". E quem pediu uma chave e **não recebeu** também fica anotado.

```animacao
livro-das-chaves-aws
```

## Uma linha do livro

Este é um evento, no formato que a AWS entrega, com os campos que mais importam:

```json evento.json
{
  "eventTime": "2027-01-02T17:42:10Z",
  "eventSource": "s3.amazonaws.com",
  "eventName": "DeleteBucketPolicy",
  "awsRegion": "sa-east-1",
  "sourceIPAddress": "203.0.113.24",
  "userAgent": "aws-cli/2.44.11",
  "userIdentity": {
    "type": "AssumedRole",
    "arn": "arn:aws:sts::123456789012:assumed-role/Operacao/rui",
    "sessionContext": { "attributes": { "mfaAuthenticated": "true" } }
  },
  "requestParameters": { "bucketName": "quitanda-fotos" },
  "readOnly": false,
  "recipientAccountId": "123456789012"
}
```

| Pergunta | Campo |
|---|---|
| Quem? | `userIdentity.arn`. A última parte, `rui`, é o nome da sessão |
| O quê? | `eventSource` e `eventName` |
| Em quê? | `requestParameters` |
| Quando? | `eventTime`, sempre em UTC: 17h42 são 14h42 em São Paulo |
| De onde? | `sourceIPAddress` e `userAgent` |
| Deu certo? | se não há `errorCode`, sim. `AccessDenied` é tentativa barrada |

Quando o "de onde" é um nome, como `cloudformation.amazonaws.com`, quem agiu foi um serviço, a pedido de alguém.

## Os quatro tipos de evento

| Tipo | Exemplo | Vem ligado? |
|---|---|---|
| **Gerenciamento** | criar servidor, mudar permissão, entrar no console | sim |
| **Dados** | ler um arquivo do S3, chamar uma Lambda | não, e é cobrado |
| **Rede** | chamadas que passam por um endpoint da VPC | não, e é cobrado |
| **Insights** | "hoje houve 40 vezes mais exclusões que o normal" | não, e é cobrado |

A segunda linha pega muita gente de surpresa no pior momento. "Quem **baixou** o arquivo de clientes?" só tem resposta se os eventos de dados daquele bucket estavam ligados **antes**.

## O histórico grátis

Os últimos 90 dias de eventos de gerenciamento estão no console, em *Event history*, e no terminal:

```bash
aws cloudtrail lookup-events \
  --lookup-attributes AttributeKey=EventName,AttributeValue=DeleteBucketPolicy \
  --start-time 2027-01-01 \
  --query 'Events[].[EventTime,Username,EventName]' --output table
```

Aceita **um** filtro por vez, e só na região em que você está. IAM e outros serviços globais aparecem na Virgínia do Norte (`us-east-1`): procurar em São Paulo quem criou um usuário não devolve nada. O emulador não grava histórico, e este comando é para a sua conta.

## A trilha

Noventa dias é pouco: muita invasão é descoberta depois disso. Uma **trilha** entrega tudo em um bucket, pelo tempo que você quiser:

```bash trilha.sh
aws s3 mb s3://quitanda-auditoria
aws cloudtrail create-trail --name conta --s3-bucket-name quitanda-auditoria \
  --is-multi-region-trail --enable-log-file-validation \
  --query '[Name,IsMultiRegionTrail,LogFileValidationEnabled]' --output text
aws cloudtrail start-logging --name conta
aws cloudtrail get-trail-status --name conta --query IsLogging
```

```text saída, do emulador
make_bucket: quitanda-auditoria
conta	True	True
true
```

Dois detalhes que derrubam quem faz pela linha de comando:

- `create-trail` cria **parada**. Sem `start-logging`, nada é gravado. Pelo console ela já começa ligada.
- na AWS, o bucket precisa antes de uma política que deixe o CloudTrail gravar. Sem ela, a resposta é `InsufficientS3BucketPolicyException`. O emulador não confere isso. A política está em [trilha da organização](/conceitos/trilha-da-organizacao-no-cloudtrail).

Os arquivos chegam em cerca de cinco minutos, em média. Não é alarme de segundos: para reagir depressa a uma ação, use uma regra do EventBridge, que recebe as mesmas chamadas.

## Quanto custa

| | São Paulo, janeiro de 2027 |
|---|---|
| Histórico de 90 dias | grátis |
| Primeira cópia dos eventos de gerenciamento | grátis, e você paga o S3 |
| Segunda trilha com os mesmos eventos | US$ 2 por 100 mil eventos |
| Eventos de dados | US$ 0,10 por 100 mil |
| Insights | US$ 0,35 por 100 mil analisados |

A segunda trilha igual é o desperdício clássico: uma criada pelo time de segurança, outra pelo de operação. E eventos de dados ligados para **todos** os buckets, incluindo o que recebe os logs, viram um laço de registros sobre registros. Escolha os buckets que têm dado sensível.

> [!nao] CloudTrail Lake fechou para novos clientes
>
> O Lake guardava eventos e respondia em SQL. Desde 31 de maio de 2026, só quem já usava continua. A AWS indica o CloudWatch no lugar, que recebe os eventos e os pesquisa com o [Logs Insights](/conceitos/logs-e-logs-insights-no-cloudwatch). Trilha, histórico e Insights não mudaram.

> [!atencao] A trilha que o invasor desliga
>
> Quem entra na conta com permissão alta costuma começar por `StopLogging` e `DeleteTrail`. Mande os arquivos para um bucket em **outra conta**, com [trava contra exclusão](/conceitos/object-lock-arquivos-que-ninguem-apaga-no-s3), e crie um aviso para essas duas ações. É o alarme com menos falso positivo que existe.
