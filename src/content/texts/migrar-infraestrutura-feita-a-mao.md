> [!definicao]
>
> **Migrar** é pôr no código e no estado o que já está no ar, sem recriar. O critério de sucesso é um só: `terraform plan` respondendo **No changes**.

> [!analogia] O inventário da herança
>
> A casa da avó tem de tudo, e ninguém sabe o quê. Você não joga fora e compra igual. Vai **cômodo por cômodo**: anota, etiqueta, confere. A reforma vem depois, com a lista na mão.

```animacao
heranca-da-avo-terraform
```

## 1. O que existe?

Na conta há coisas que alguém criou ao longo de anos:

```bash
aws sns list-topics --query 'Topics[].TopicArn' --output text
aws dynamodb list-tables --query 'TableNames' --output text
aws logs describe-log-groups --query 'logGroups[].[logGroupName,retentionInDays]' --output text
```

```text o inventário
arn:aws:sns:sa-east-1:123456789012:loja-pedidos
arn:aws:sns:sa-east-1:123456789012:loja-avisos
loja-carrinho
/loja/api	None
```

Em uma conta grande, o **AWS Resource Explorer** e a fatura ajudam: o que custa dinheiro está na conta.

## 2. Em que ordem?

| Fatia | Risco se errar |
| --- | --- |
| Avisos, logs, alarmes | Baixo. **Comece aqui** |
| Buckets, filas | Médio |
| Permissões | Médio: algo pode parar de acessar |
| Rede | Alto |
| Bancos | Altíssimo. Por último |

## 3. Importar uma fatia

```hcl importar.tf
locals {
  topicos = toset(["loja-pedidos", "loja-avisos"])
}

import {
  for_each = local.topicos
  to       = aws_sns_topic.loja[each.key]
  id       = "arn:aws:sns:sa-east-1:123456789012:${each.key}"
}

import {
  to = aws_dynamodb_table.carrinho
  id = "loja-carrinho"
}

import {
  to = aws_cloudwatch_log_group.api
  id = "/loja/api"
}
```

```hcl recursos.tf
resource "aws_sns_topic" "loja" {
  for_each = local.topicos
  name     = each.key
}

resource "aws_dynamodb_table" "carrinho" {
  name         = "loja-carrinho"
  billing_mode = "PAY_PER_REQUEST"
  hash_key     = "id"

  attribute {
    name = "id"
    type = "S"
  }
}

resource "aws_cloudwatch_log_group" "api" {
  name              = "/loja/api"
  retention_in_days = 14
}
```

```text terraform plan
          - "dono" = "ana" -> null
      ~ retention_in_days           = 0 -> 14
      ~ tags                                     = {
      ~ tags_all                                 = {
  # aws_cloudwatch_log_group.api will be updated in-place
  # aws_dynamodb_table.carrinho will be imported
  # aws_sns_topic.loja["loja-avisos"] will be updated in-place
  # aws_sns_topic.loja["loja-pedidos"] will be updated in-place
Plan: 4 to import, 0 to add, 3 to change, 0 to destroy.
```

## 4. Chegar ao plano limpo

O plano quer **mudar** coisas. Duas são diferenças entre o meu código e a realidade:

- As etiquetas `dono = ana` existem e eu não escrevi. O Terraform ia **apagá-las**.
- Os logs não têm prazo, e eu pus 14 dias. É uma **melhoria**, e melhoria não entra agora.

Corrijo o código para descrever o que **é**:

```hcl recursos.tf
resource "aws_sns_topic" "loja" {
  for_each = local.topicos
  name     = each.key
  tags     = { dono = "ana" }
}

resource "aws_dynamodb_table" "carrinho" {
  name         = "loja-carrinho"
  billing_mode = "PAY_PER_REQUEST"
  hash_key     = "id"

  attribute {
    name = "id"
    type = "S"
  }
}

resource "aws_cloudwatch_log_group" "api" {
  name = "/loja/api"
}
```

```text terraform plan
Plan: 4 to import, 0 to add, 0 to change, 0 to destroy.
```

```text terraform apply, e um plano de novo
Apply complete! Resources: 4 imported, 0 added, 0 changed, 0 destroyed.
No changes. Your infrastructure matches the configuration.
```

A fatia está pronta. Nada foi recriado, e o sistema nem percebeu.

## 5. Agora, sim, melhorar

Em **outro** pull request, volta o `retention_in_days = 14`. O plano mostra uma mudança só, e o revisor entende na hora.

## 6. Fechar a porta

- Tire a permissão de escrita das pessoas no painel, fatia por fatia.
- Deixe um acesso de emergência, registrado.
- Ligue a [ronda diária](/conceitos/drift-com-agendamento).

Sem este passo, em três meses o código e a realidade se separam outra vez.

## Ferramentas que ajudam

`terraform plan -generate-config-out` escreve um rascunho. Desde a 1.14, `terraform query` procura recursos e sugere os blocos `import`. Ferramentas de fora, como o Terraformer, geram a conta inteira de uma vez, com milhares de linhas que alguém terá de entender.

> [!sim] Proteja antes de importar o banco
>
> O primeiro `apply` da fatia dos bancos já deve ter [`prevent_destroy`](/conceitos/lifecycle-no-terraform).

> [!nao] “Já que estou aqui, vou mudar o nome”
>
> Em cima de um recurso recém-importado, mudar o nome costuma **recriar**. Primeiro, importar. Outro dia, mudar.

> [!atencao] E o que não vale a pena trazer?
>
> Algo que será desligado em dois meses pode ficar de fora. Anote no README **o que ficou** e por quê.
