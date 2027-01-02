> [!definicao]
>
> Modelos para **copiar, trocar e testar**. Cada um é pequeno de propósito. Para entender as partes, veja [a estrutura de uma política](/conceitos/anatomia-de-uma-politica-em-json-na-aws).

> [!analogia] O molde de costura
>
> O molde da camisa serve para começar. Ninguém corta o pano sem medir o braço de quem vai vestir. Política copiada sem trocar o número da conta é manga de outro corpo: ou aperta, ou sobra. Aqui, **sobrar** é o perigo.

```animacao
molde-e-medida-aws
```

## 1. Ler um balde

```json ler-balde.json
{
  "Version": "2012-10-17",
  "Statement": [
    { "Effect": "Allow", "Action": "s3:ListBucket", "Resource": "arn:aws:s3:::quitanda-notas" },
    { "Effect": "Allow", "Action": "s3:GetObject", "Resource": "arn:aws:s3:::quitanda-notas/*" }
  ]
}
```

Listar é no **balde**; ler é no **objeto**, com `/*`. Trocar os dois é o erro número um.

## 2. Gravar só em uma pasta

```json gravar-pasta.json
{
  "Version": "2012-10-17",
  "Statement": [
    { "Effect": "Allow", "Action": ["s3:PutObject", "s3:AbortMultipartUpload"],
      "Resource": "arn:aws:s3:::quitanda-notas/entrada/*" }
  ]
}
```

Não inclui ler nem apagar. Se o balde usa chave própria do KMS, falta `kms:GenerateDataKey` na chave.

## 3. Uma função com a sua tabela

```json tabela.json
{
  "Version": "2012-10-17",
  "Statement": [
    { "Effect": "Allow",
      "Action": ["dynamodb:GetItem", "dynamodb:PutItem", "dynamodb:UpdateItem", "dynamodb:Query"],
      "Resource": ["arn:aws:dynamodb:sa-east-1:123456789012:table/pedidos",
                   "arn:aws:dynamodb:sa-east-1:123456789012:table/pedidos/index/*"] }
  ]
}
```

Sem `Scan` e sem `DeleteItem`, de propósito. O índice é um recurso à parte.

## 4. Consumir uma fila

```json fila.json
{
  "Version": "2012-10-17",
  "Statement": [
    { "Effect": "Allow",
      "Action": ["sqs:ReceiveMessage", "sqs:DeleteMessage", "sqs:GetQueueAttributes", "sqs:ChangeMessageVisibility"],
      "Resource": "arn:aws:sqs:sa-east-1:123456789012:pedidos" }
  ]
}
```

## 5. Ler os segredos de um sistema

```json segredos.json
{
  "Version": "2012-10-17",
  "Statement": [
    { "Effect": "Allow", "Action": "secretsmanager:GetSecretValue",
      "Resource": "arn:aws:secretsmanager:sa-east-1:123456789012:secret:quitanda/api/*" }
  ]
}
```

A AWS acrescenta seis letras ao fim do nome do segredo. Por isso o `*`.

## 6. Quem pode usar o papel

Esta é a política de **confiança** do papel, e não a de permissão. Serve para uma tarefa do ECS:

```json confianca.json
{
  "Version": "2012-10-17",
  "Statement": [
    { "Effect": "Allow", "Principal": { "Service": "ecs-tasks.amazonaws.com" }, "Action": "sts:AssumeRole",
      "Condition": { "StringEquals": { "aws:SourceAccount": "123456789012" } } }
  ]
}
```

Troque o serviço: `lambda.amazonaws.com`, `ec2.amazonaws.com`, `scheduler.amazonaws.com`. Para o EC2, tire a condição. A do GitHub está em [GitHub Actions com a AWS](/conceitos/github-actions-com-a-aws).

## 7. Só nestas regiões

```json regioes.json
{
  "Version": "2012-10-17",
  "Statement": [
    { "Effect": "Deny",
      "NotAction": ["iam:*", "sts:*", "organizations:*", "cloudfront:*", "route53:*", "support:*", "budgets:*", "ce:*", "waf:*", "wafv2:*", "globalaccelerator:*", "account:*", "s3:ListAllMyBuckets"],
      "Resource": "*",
      "Condition": { "StringNotEquals": { "aws:RequestedRegion": ["sa-east-1", "us-east-1"] } } }
  ]
}
```

A lista em `NotAction` são serviços **globais**, que respondem por uma região fixa. Teste em uma conta vazia antes de aplicar na empresa.

## 8. Apagar só com segundo fator

```json sem-mfa.json
{
  "Version": "2012-10-17",
  "Statement": [
    { "Effect": "Deny",
      "Action": ["ec2:TerminateInstances", "rds:DeleteDBInstance", "s3:DeleteBucket", "dynamodb:DeleteTable"],
      "Resource": "*",
      "Condition": { "BoolIfExists": { "aws:MultiFactorAuthPresent": "false" } } }
  ]
}
```

O `IfExists` barra também quem entra com chave fixa, que não traz essa informação. Ele atinge **programas**: não ponha no papel da esteira.

## 9. Cada time mexe no que é seu

```json por-etiqueta.json
{
  "Version": "2012-10-17",
  "Statement": [
    { "Effect": "Allow", "Action": ["ec2:StartInstances", "ec2:StopInstances", "ec2:RebootInstances"],
      "Resource": "arn:aws:ec2:*:123456789012:instance/*",
      "Condition": { "StringEquals": { "aws:ResourceTag/time": "${aws:PrincipalTag/time}" } } }
  ]
}
```

Quem pode **mudar a etiqueta** fura esta regra. Controle também `ec2:CreateTags`.

## 10. Balde só com cadeado

Vai **no balde**, e não na pessoa:

```json so-https.json
{
  "Version": "2012-10-17",
  "Statement": [
    { "Effect": "Deny", "Principal": "*", "Action": "s3:*",
      "Resource": ["arn:aws:s3:::quitanda-notas", "arn:aws:s3:::quitanda-notas/*"],
      "Condition": { "Bool": { "aws:SecureTransport": "false" } } }
  ]
}
```

## Testando os dez

Testar só o que passa não prova nada. Aqui vai o **sim** e o **não** de alguns, na calculadora do artigo [como a AWS decide](/conceitos/como-a-aws-decide-permitir-ou-negar), que segue as regras da documentação:

```bash testes.sh
B=arn:aws:s3:::quitanda-notas
M=arn:aws:ec2:sa-east-1:123456789012:instance/i-0a1
echo '{"Statement": {"Effect": "Allow", "Action": "*", "Resource": "*"}}' > tudo.json
python3 decide.py s3:GetObject $B/2027/a.pdf --identidade ler-balde.json
python3 decide.py s3:PutObject $B/2027/a.pdf --identidade gravar-pasta.json
python3 decide.py dynamodb:Scan arn:aws:dynamodb:sa-east-1:123456789012:table/pedidos --identidade tabela.json
python3 decide.py ec2:RunInstances $M --identidade tudo.json --identidade regioes.json --contexto aws:RequestedRegion=eu-west-1
python3 decide.py s3:DeleteBucket $B --identidade tudo.json --identidade sem-mfa.json
python3 decide.py ec2:StopInstances $M --identidade por-etiqueta.json --contexto aws:ResourceTag/time=loja --contexto aws:PrincipalTag/time=loja
python3 decide.py ec2:StopInstances $M --identidade por-etiqueta.json --contexto aws:ResourceTag/time=dados --contexto aws:PrincipalTag/time=loja
```

```text sete perguntas, cada uma com a resposta que se espera
PERMITIDO  s3:GetObject em arn:aws:s3:::quitanda-notas/2027/a.pdf
NEGADO     s3:PutObject em arn:aws:s3:::quitanda-notas/2027/a.pdf
           ninguém permitiu (negação implícita)
NEGADO     dynamodb:Scan em arn:aws:dynamodb:sa-east-1:123456789012:table/pedidos
           ninguém permitiu (negação implícita)
NEGADO     ec2:RunInstances em arn:aws:ec2:sa-east-1:123456789012:instance/i-0a1
           Deny explícito em regioes.json (identidade)
NEGADO     s3:DeleteBucket em arn:aws:s3:::quitanda-notas
           Deny explícito em sem-mfa.json (identidade)
PERMITIDO  ec2:StopInstances em arn:aws:ec2:sa-east-1:123456789012:instance/i-0a1
NEGADO     ec2:StopInstances em arn:aws:ec2:sa-east-1:123456789012:instance/i-0a1
           ninguém permitiu (negação implícita)
```

Na sua conta, confira com o [IAM Access Analyzer](/conceitos/iam-access-analyzer) e com o `simulate-principal-policy`.

> [!atencao] O asterisco provisório
>
> "Põe `*` para andar, depois a gente fecha." O depois não chega, e ninguém tem coragem de mexer, porque não sabe o que vai quebrar. Comece fechado: o erro de `AccessDenied` **diz** qual ação faltou. Acrescentar leva um minuto.
