> [!definicao]
>
> Comparar ferramentas no abstrato cansa. Aqui está um serviço pequeno e real da quitanda, escrito nas quatro: uma **fila** recebe pedidos, uma **função** lê a fila e uma **tabela** guarda o recibo. Leia os quatro arquivos e veja em qual você se sente em casa.

> [!analogia] O mesmo bolo em quatro fornos
>
> Forno a lenha, a gás, elétrico e de padaria. A receita é uma, e o bolo sai **igual**. Muda quem acende, quem vigia e quantos botões há. A padaria escolhe o forno pensando em quem vai trabalhar nele às quatro da manhã.

```animacao
mesmo-bolo-quatro-fornos-aws
```

## O código da função, igual nas quatro

```py recibo/index.py
import json, os
import boto3
tabela = boto3.resource("dynamodb").Table(os.environ["TABELA"])
def handler(evento, contexto):
    for mensagem in evento["Records"]:
        pedido = json.loads(mensagem["body"])
        tabela.put_item(Item={"id": pedido["id"], "cliente": pedido["cliente"]})
```

## CloudFormation: cada peça à vista

```yaml cfn.yaml
Resources:
  Pedidos:
    Type: AWS::DynamoDB::Table
    Properties:
      BillingMode: PAY_PER_REQUEST
      AttributeDefinitions: [{ AttributeName: id, AttributeType: S }]
      KeySchema: [{ AttributeName: id, KeyType: HASH }]
  Fila:
    Type: AWS::SQS::Queue
    Properties: { VisibilityTimeout: 60 }
  Papel:
    Type: AWS::IAM::Role
    Properties:
      AssumeRolePolicyDocument:
        Version: "2012-10-17"
        Statement:
          - { Effect: Allow, Principal: { Service: lambda.amazonaws.com }, Action: "sts:AssumeRole" }
      ManagedPolicyArns: ["arn:aws:iam::aws:policy/service-role/AWSLambdaBasicExecutionRole"]
      Policies:
        - PolicyName: recibo
          PolicyDocument:
            Version: "2012-10-17"
            Statement:
              - { Effect: Allow, Resource: !GetAtt Fila.Arn,
                  Action: ["sqs:ReceiveMessage", "sqs:DeleteMessage", "sqs:GetQueueAttributes"] }
              - { Effect: Allow, Action: "dynamodb:PutItem", Resource: !GetAtt Pedidos.Arn }
  Recibo:
    Type: AWS::Lambda::Function
    Properties:
      Runtime: python3.13
      Handler: index.handler
      Role: !GetAtt Papel.Arn
      Timeout: 10
      Environment: { Variables: { TABELA: !Ref Pedidos } }
      Code: recibo/
  Ligacao:
    Type: AWS::Lambda::EventSourceMapping
    Properties: { EventSourceArn: !GetAtt Fila.Arn, FunctionName: !Ref Recibo, BatchSize: 10 }
```

`Code: recibo/` é um caminho do seu computador. O comando `aws cloudformation package` compacta a pasta, manda ao S3 e troca a linha pelo endereço.

## SAM: a caixa pronta

```yaml sam.yaml
Transform: AWS::Serverless-2016-10-31
Resources:
  Pedidos:
    Type: AWS::Serverless::SimpleTable
  Fila:
    Type: AWS::SQS::Queue
    Properties: { VisibilityTimeout: 60 }
  Recibo:
    Type: AWS::Serverless::Function
    Properties:
      CodeUri: recibo/
      Runtime: python3.13
      Handler: index.handler
      Timeout: 10
      Environment: { Variables: { TABELA: !Ref Pedidos } }
      Policies:
        - DynamoDBWritePolicy: { TableName: !Ref Pedidos }
      Events:
        Fila: { Type: SQS, Properties: { Queue: !GetAtt Fila.Arn, BatchSize: 10 } }
```

## CDK: programar

```ts cdk.ts
import { App, Stack, Duration } from "aws-cdk-lib";
import { TableV2, AttributeType } from "aws-cdk-lib/aws-dynamodb";
import { Queue } from "aws-cdk-lib/aws-sqs";
import { Function, Runtime, Code } from "aws-cdk-lib/aws-lambda";
import { SqsEventSource } from "aws-cdk-lib/aws-lambda-event-sources";
const pilha = new Stack(new App(), "QuitandaRecibos");
const pedidos = new TableV2(pilha, "Pedidos", {
  partitionKey: { name: "id", type: AttributeType.STRING },
});
const fila = new Queue(pilha, "Fila", { visibilityTimeout: Duration.seconds(60) });
const recibo = new Function(pilha, "Recibo", {
  runtime: Runtime.PYTHON_3_13,
  handler: "index.handler",
  code: Code.fromAsset("recibo"),
  timeout: Duration.seconds(10),
  environment: { TABELA: pedidos.tableName },
});
recibo.addEventSource(new SqsEventSource(fila, { batchSize: 10 }));
pedidos.grantWriteData(recibo);
```

## Terraform: tudo escrito, e serve fora da AWS

```hcl main.tf
terraform {
  required_providers { aws = { source = "hashicorp/aws" } }
}
resource "aws_dynamodb_table" "pedidos" {
  name         = "quitanda-pedidos"
  billing_mode = "PAY_PER_REQUEST"
  hash_key     = "id"
  attribute {
    name = "id"
    type = "S"
  }
}
resource "aws_sqs_queue" "fila" {
  name                       = "quitanda-recibos"
  visibility_timeout_seconds = 60
}
resource "aws_iam_role" "recibo" {
  name = "quitanda-recibo"
  assume_role_policy = jsonencode({ Version = "2012-10-17", Statement = [
    { Effect = "Allow", Principal = { Service = "lambda.amazonaws.com" }, Action = "sts:AssumeRole" }
  ] })
}
resource "aws_iam_role_policy" "recibo" {
  role = aws_iam_role.recibo.id
  policy = jsonencode({ Version = "2012-10-17", Statement = [
    { Effect = "Allow", Action = "dynamodb:PutItem", Resource = aws_dynamodb_table.pedidos.arn },
    { Effect = "Allow", Resource = aws_sqs_queue.fila.arn, Action = ["sqs:ReceiveMessage", "sqs:DeleteMessage", "sqs:GetQueueAttributes"] }
  ] })
}
resource "aws_iam_role_policy_attachment" "logs" {
  role       = aws_iam_role.recibo.name
  policy_arn = "arn:aws:iam::aws:policy/service-role/AWSLambdaBasicExecutionRole"
}
resource "aws_lambda_function" "recibo" {
  function_name = "quitanda-recibo"
  runtime       = "python3.13"
  handler       = "index.handler"
  role          = aws_iam_role.recibo.arn
  filename      = "recibo.zip"
  timeout       = 10
  environment { variables = { TABELA = aws_dynamodb_table.pedidos.name } }
}
resource "aws_lambda_event_source_mapping" "fila" {
  event_source_arn = aws_sqs_queue.fila.arn
  function_name    = aws_lambda_function.recibo.arn
}
```

## Conferir e ver funcionando

```text linhas sem contar as vazias
ferramenta         linhas  conferência
CloudFormation         38  cfn-lint: passou
SAM                    19  sam validate: passou
CDK                    19  cdk synth: passou
Terraform              46  terraform validate: passou
```

A versão em CloudFormation, criada em um [emulador](/conceitos/emular-a-aws-no-computador-com-moto-e-localstack) que executa funções de verdade:

```bash
aws sqs send-message --queue-url "$FILA" \
  --message-body '{"id": "812", "cliente": "Bia"}' >/dev/null
sleep 8
aws dynamodb scan --table-name "$TABELA" --query 'Items[].[id.S, cliente.S]' --output text
```

```text saída
812	Bia
```

A função acordou e gravou o recibo.

## O que reparar

| Pergunta | CloudFormation | SAM | CDK | Terraform |
|---|---|---|---|---|
| Quem escreveu o papel? | você | ele | ele | você |
| Quem empacota o código? | `package` | `sam build` | ele | você, ou o *provider* `archive` |
| Nome dos recursos | inventado | inventado | inventado | você escolhe |
| Apagar tudo | `delete-stack` | `sam delete` | `cdk destroy` | `terraform destroy` |

O Terraform pediu nomes, e por isso dois ambientes na mesma conta brigam, a não ser que o nome leve o ambiente. O CDK e o SAM liberaram mais ações no banco do que o `PutItem` que a função usa: é o preço do atalho. Para decidir, leia [Terraform ou CDK](/conceitos/terraform-ou-cdk). O custo na AWS é o **mesmo** nas quatro. Nenhuma cobra pelo serviço de criar.

> [!atencao] Traduzir por esporte
>
> Ter as quatro versões guardadas parece prudente e vira quatro coisas para manter, três delas erradas em um mês. Escolha uma, apague as outras e anote no repositório **por que** escolheu. A próxima pessoa vai perguntar.
