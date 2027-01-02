> [!definicao]
>
> **ARN** (*Amazon Resource Name*) é o **nome completo** de um recurso. Dois servidores podem se chamar "loja"; dois ARNs iguais não existem. Ele aparece em políticas, mensagens de erro e em quase todo comando.

> [!analogia] O endereço no envelope
>
> "Entregar na casa da Bia" não leva a lugar nenhum. O envelope precisa de **país, cidade, rua, número e nome**. O ARN é o envelope da AWS, e cada pedaço tem lugar certo. Faltou um pedaço, a carta volta.

```animacao
envelope-completo-aws
```

## As partes

```text Um ARN, pedaço por pedaço
arn:aws:sqs:sa-east-1:123456789012:quitanda-pedidos
 |   |   |      |           |              |
 |   |   |      |           |              nome do recurso
 |   |   |      |           conta
 |   |   |      região
 |   |   serviço
 |   partição (aws, aws-cn na China, aws-us-gov no governo dos EUA)
 sempre "arn"
```

## Nem todos preenchem tudo

Vamos criar quatro recursos e pedir o endereço de cada um.

```bash criar.sh
aws sqs create-queue --queue-name quitanda-pedidos >/dev/null
aws sns create-topic --name quitanda-avisos --query TopicArn --output text
aws sqs get-queue-attributes --queue-url "$(aws sqs get-queue-url --queue-name quitanda-pedidos --query QueueUrl --output text)" \
  --attribute-names QueueArn --query Attributes.QueueArn --output text
aws iam create-role --role-name quitanda-entregas \
  --assume-role-policy-document '{"Version":"2012-10-17","Statement":[]}' --query Role.Arn --output text
aws dynamodb create-table --table-name pedidos --billing-mode PAY_PER_REQUEST \
  --attribute-definitions AttributeName=id,AttributeType=S \
  --key-schema AttributeName=id,KeyType=HASH --query TableDescription.TableArn --output text
```

```text saída
arn:aws:sns:sa-east-1:123456789012:quitanda-avisos
arn:aws:sqs:sa-east-1:123456789012:quitanda-pedidos
arn:aws:iam::123456789012:role/quitanda-entregas
arn:aws:dynamodb:sa-east-1:123456789012:table/pedidos
```

Repare em duas coisas:

- O papel do **IAM** tem `::` no lugar da região, porque o IAM é global.
- Alguns usam `tipo/nome` (`table/pedidos`, `role/quitanda-entregas`), e outros, só o nome.

O **S3** é o mais curto de todos: `arn:aws:s3:::quitanda-notas`, sem região e sem conta, porque o nome de um bucket comum é único no mundo.

## O asterisco

Em uma [política](/conceitos/anatomia-de-uma-politica-em-json-na-aws), o ARN pode levar `*`, que significa "qualquer coisa aqui":

| ARN na política | Vale para |
|---|---|
| `arn:aws:s3:::quitanda-notas` | o bucket (listar o que há dentro) |
| `arn:aws:s3:::quitanda-notas/*` | os arquivos dentro dele (ler, gravar) |
| `arn:aws:s3:::quitanda-notas/2027/*` | só os arquivos da pasta 2027 |
| `arn:aws:sqs:sa-east-1:123456789012:quitanda-*` | toda fila que comece com `quitanda-` |
| `*` | tudo, em todo lugar |

## Separar os pedaços

Às vezes um script precisa da conta ou do nome. Como o separador é `:`, o `cut` resolve:

```bash
ARN=arn:aws:dynamodb:sa-east-1:123456789012:table/pedidos
echo "região: $(echo $ARN | cut -d: -f4)"
echo "conta:  $(echo $ARN | cut -d: -f5)"
echo "nome:   ${ARN##*/}"
```

```text saída
região: sa-east-1
conta:  123456789012
nome:   pedidos
```

> [!atencao] Liberei o bucket e continua negado
>
> O erro campeão. A pessoa libera `s3:GetObject` em `arn:aws:s3:::quitanda-notas` e recebe `AccessDenied`. Ler um arquivo é uma ação sobre o **arquivo**, e o ARN dele tem `/*`. Listar é uma ação sobre o **bucket**, sem `/*`. Uma política de leitura completa leva os dois.
