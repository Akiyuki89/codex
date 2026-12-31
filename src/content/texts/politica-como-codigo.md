> [!definicao]
>
> **Política como código** é escrever as regras da empresa em um programa que examina o plano. “Ninguém apaga banco na sexta” deixa de ser um combinado e vira uma verificação.

> [!analogia] O fiscal da catraca
>
> A placa “proibido menores” depende de alguém ler. A **catraca que confere o documento** não esquece, não tem pressa e trata todos igual.

```animacao
fiscal-da-catraca-terraform
```

## O plano em JSON

```hcl main.tf
terraform {
  required_providers {
    aws = {
      source  = "hashicorp/aws"
      version = "~> 6.0"
    }
  }
}

resource "aws_sns_topic" "pedidos" {
  name = "loja-pedidos"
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
```

Alguém apaga os dois blocos do código e pede um plano:

```bash
terraform plan -out=p.tfplan
terraform show -json p.tfplan > plano.json
```

## A regra, em Rego

```text politica/apagar.rego
package terraform

com_dados := {"aws_db_instance", "aws_dynamodb_table", "aws_s3_bucket"}

deny contains msg if {
  some r in input.resource_changes
  "delete" in r.change.actions
  r.type in com_dados
  msg := sprintf("%s guarda dados e não pode ser apagado", [r.address])
}
```

Lê-se: há uma proibição se **algum** recurso será apagado **e** o tipo dele está na lista.

```bash
opa eval --format pretty -d politica -i plano.json data.terraform.deny
```

```text saída
[
  "aws_dynamodb_table.carrinho guarda dados e não pode ser apagado"
]
```

O tópico de avisos podia sair, e a tabela não. Para o CI falhar, peça um código de erro:

```text opa eval --fail-defined
aws_dynamodb_table.carrinho guarda dados e não pode ser apagado
código de saída: 1
```

## Teste a regra

```text politica/apagar_test.rego
package terraform_test

import data.terraform

test_tabela_e_barrada if {
  count(terraform.deny) == 1 with input as {"resource_changes": [{
    "address": "aws_dynamodb_table.x",
    "type": "aws_dynamodb_table",
    "change": {"actions": ["delete"]},
  }]}
}

test_criar_pode if {
  count(terraform.deny) == 0 with input as {"resource_changes": [{
    "address": "aws_dynamodb_table.x",
    "type": "aws_dynamodb_table",
    "change": {"actions": ["create"]},
  }]}
}
```

```text opa test politica -v
data.terraform_test.test_criar_pode: PASS
data.terraform_test.test_tabela_e_barrada: PASS
PASS: 2/2
```

## As ferramentas

| | Onde roda | Linguagem | Custo |
| --- | --- | --- | --- |
| **OPA** e **Conftest** | Em qualquer CI | Rego | Grátis |
| **Sentinel** | HCP Terraform | Sentinel | Conforme o plano |
| **Terraform Policy** | HCP Terraform, desde a 1.17 | Parecida com HCL | Conforme o plano |

O Conftest é um programa que usa o OPA por baixo, com uma saída mais amigável.

## Boas regras para começar

- Recurso com dados não se apaga sem uma aprovação extra.
- [Etiquetas obrigatórias](/conceitos/etiquetas-obrigatorias).
- Só as regiões da empresa.
- Nada de porta 22 ou 5432 aberta para `0.0.0.0/0`.

> [!sim] A mensagem deve dizer como resolver
>
> “Proibido” gera um chamado. “Peça ao time de dados a etiqueta aprova-exclusao” resolve.

> [!nao] Regra sem saída de emergência
>
> Às três da manhã, alguém precisa apagar algo de verdade. Preveja a exceção, com registro de quem usou.

> [!atencao] Apagar é mais que delete
>
> Em uma troca, as ações são `["delete", "create"]`. A regra acima pega os dois casos, porque procura `delete` **dentro** da lista.
