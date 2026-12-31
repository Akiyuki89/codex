> [!definicao]
>
> A **Lambda** executa uma função quando algo acontece. O **API Gateway** transforma uma visita na internet em uma chamada para ela.

> [!analogia] O chaveiro 24 horas
>
> Ele não fica parado na sua porta. Você **liga, ele vem, resolve e cobra a visita**. Mês sem problema, conta zero. O telefone é o API Gateway.

```animacao
chaveiro-24-horas-terraform
```

## O programa

```py src/app.py
import json

def handler(event, context):
    nome = (event.get("queryStringParameters") or {}).get("nome", "mundo")
    return {
        "statusCode": 200,
        "headers": {"content-type": "application/json; charset=utf-8"},
        "body": json.dumps({"mensagem": f"olá, {nome}"}, ensure_ascii=False),
    }
```

## A infraestrutura

```hcl main.tf
terraform {
  required_providers {
    aws = {
      source  = "hashicorp/aws"
      version = "~> 6.0"
    }
    archive = {
      source  = "hashicorp/archive"
      version = "~> 2.7"
    }
  }
}

data "archive_file" "ola" {
  type        = "zip"
  source_dir  = "${path.module}/src"
  output_path = "${path.module}/ola.zip"
}

data "aws_iam_policy_document" "confianca" {
  statement {
    actions = ["sts:AssumeRole"]
    principals {
      type        = "Service"
      identifiers = ["lambda.amazonaws.com"]
    }
  }
}

resource "aws_iam_role" "ola" {
  name               = "ola"
  assume_role_policy = data.aws_iam_policy_document.confianca.json
}

resource "aws_iam_role_policy_attachment" "logs" {
  role       = aws_iam_role.ola.name
  policy_arn = "arn:aws:iam::aws:policy/service-role/AWSLambdaBasicExecutionRole"
}

resource "aws_cloudwatch_log_group" "ola" {
  name              = "/aws/lambda/ola"
  retention_in_days = 14
}

resource "aws_lambda_function" "ola" {
  function_name    = "ola"
  filename         = data.archive_file.ola.output_path
  source_code_hash = data.archive_file.ola.output_base64sha256
  handler          = "app.handler"
  runtime          = "python3.14"
  architectures    = ["arm64"]
  memory_size      = 128
  timeout          = 10
  role             = aws_iam_role.ola.arn

  depends_on = [aws_cloudwatch_log_group.ola]
}

resource "aws_apigatewayv2_api" "ola" {
  name          = "ola"
  protocol_type = "HTTP"
}

resource "aws_apigatewayv2_integration" "ola" {
  api_id                 = aws_apigatewayv2_api.ola.id
  integration_type       = "AWS_PROXY"
  integration_uri        = aws_lambda_function.ola.invoke_arn
  payload_format_version = "2.0"
}

resource "aws_apigatewayv2_route" "ola" {
  api_id    = aws_apigatewayv2_api.ola.id
  route_key = "GET /ola"
  target    = "integrations/${aws_apigatewayv2_integration.ola.id}"
}

resource "aws_apigatewayv2_stage" "padrao" {
  api_id      = aws_apigatewayv2_api.ola.id
  name        = "$default"
  auto_deploy = true
}

resource "aws_lambda_permission" "gateway" {
  statement_id  = "gateway"
  action        = "lambda:InvokeFunction"
  function_name = aws_lambda_function.ola.function_name
  principal     = "apigateway.amazonaws.com"
  source_arn    = "${aws_apigatewayv2_api.ola.execution_arn}/*/*"
}

output "endereco" {
  value = "${aws_apigatewayv2_api.ola.api_endpoint}/ola"
}
```

```text terraform apply
Apply complete! Resources: 9 added, 0 changed, 0 destroyed.
```

E a função, rodando aqui mesmo com o Python:

```text python3
{"mensagem": "olá, Bia"}
```

## As linhas que se esquecem

| Linha | Sem ela |
| --- | --- |
| `source_code_hash` | Você muda o código, e o Terraform diz que nada mudou |
| `aws_lambda_permission` | O endereço responde `Internal Server Error` |
| `aws_cloudwatch_log_group` | A Lambda cria um que guarda logs **para sempre** |
| `payload_format_version` | O formato do evento muda, e o código não acha os campos |

Vale conferir a primeira. Mudo uma letra do programa:

```text terraform plan
  # aws_lambda_function.ola will be updated in-place
      ~ source_code_hash               = "…" -> "…"
Plan: 0 to add, 1 to change, 0 to destroy.
```

## Dependências

O `archive_file` empacota **o que está na pasta**. Se o programa usa bibliotecas, instale antes, na mesma pasta: `pip install -r requirements.txt -t src/`. Com biblioteca compilada, faça isso em uma imagem igual à da Lambda, ou use um contêiner.

## HTTP ou REST?

O API Gateway tem dois tipos. O **HTTP** (`apigatewayv2`), usado aqui, é mais barato e serve para quase tudo. O **REST** tem chaves de uso, cache e validação. Se não precisa disso, fique no primeiro.

> [!sim] Uma URL direta, sem gateway
>
> `aws_lambda_function_url` dá um endereço à função, sem custo extra. Ótimo para um webhook.

> [!nao] `timeout` alto “por segurança”
>
> O padrão é 3 segundos. Subiu para 900? Uma função travada cobra 15 minutos a cada chamada.

> [!atencao] Este exemplo está pronto para crescer
>
> Troque o `source_dir`, acrescente rotas e dê ao papel as [permissões](/conceitos/iam-com-terraform) de que ele precisa. O resto não muda.
