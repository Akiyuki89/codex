> [!definicao]
>
> Um **recurso efêmero** (`ephemeral`) produz um valor que existe só durante a execução. Um **argumento write-only** (termina em `_wo`) recebe esse valor, envia ao serviço e **não o grava** no estado.

> [!analogia] O carteiro e o envelope
>
> O carteiro leva o envelope lacrado da sua mão até a porta do vizinho. Ele não abre, não tira cópia, não anota o que havia dentro. No caderno dele fica só “entrega nº **1**, feita”.

```animacao
carteiro-e-envelope-terraform
```

## O caminho antigo

```hcl antigo
resource "random_password" "banco" {
  length = 24
}

resource "aws_db_instance" "loja" {
  password = random_password.banco.result
  # ...
}
```

A senha fica no estado **duas vezes**: no `random_password` e no `aws_db_instance`.

## O caminho novo

```hcl main.tf
terraform {
  required_providers {
    aws = {
      source  = "hashicorp/aws"
      version = "~> 6.0"
    }
    random = {
      source  = "hashicorp/random"
      version = "~> 3.7"
    }
  }
}

ephemeral "random_password" "banco" {
  length = 24
}

resource "aws_secretsmanager_secret" "banco" {
  name = "ipe-banco"
}

resource "aws_secretsmanager_secret_version" "banco" {
  secret_id                = aws_secretsmanager_secret.banco.id
  secret_string_wo         = ephemeral.random_password.banco.result
  secret_string_wo_version = 1
}
```

```text terraform apply
ephemeral.random_password.banco: Opening...
ephemeral.random_password.banco: Opening complete after 0s
ephemeral.random_password.banco: Closing...
ephemeral.random_password.banco: Closing complete after 0s
ephemeral.random_password.banco: Opening...
ephemeral.random_password.banco: Opening complete after 0s
aws_secretsmanager_secret.banco: Creation complete after 0s
aws_secretsmanager_secret_version.banco: Creation complete after 0s
ephemeral.random_password.banco: Closing...
ephemeral.random_password.banco: Closing complete after 0s
Apply complete! Resources: 2 added, 0 changed, 0 destroyed.
```

`Opening` e `Closing`: a senha nasceu, foi entregue ao cofre da AWS e sumiu.

O que sobrou no estado:

```bash
terraform state show aws_secretsmanager_secret_version.banco
```

```text saída
    has_secret_string_wo     = true
    secret_string            = (sensitive value)
    secret_string_wo         = (write-only attribute)
    secret_string_wo_version = 1
```

Só a versão. A senha não está em lugar nenhum do Terraform.

## Para que serve a versão

Se ele não guarda a senha, não tem como comparar a nova com a antiga. Então **você** avisa que mudou, aumentando o número:

```hcl trocar a senha
secret_string_wo_version = 2
```

Sem mexer no número, nada é reenviado, mesmo que o sorteio dê outro valor. E ele dá, a cada execução.

## Ler do cofre e entregar ao banco

```hcl exemplo
ephemeral "aws_secretsmanager_secret_version" "banco" {
  secret_id = aws_secretsmanager_secret.banco.id
}

resource "aws_db_instance" "loja" {
  password_wo         = ephemeral.aws_secretsmanager_secret_version.banco.secret_string
  password_wo_version = 1
  # ...
}
```

## Onde dá para usar

O argumento `_wo` precisa existir no recurso. Procure na página dele no Registry. AWS, Google e Azure já têm em bancos e cofres, e a lista cresce.

> [!nao] Guardar o valor efêmero em um output comum
>
> O Terraform recusa, e com razão: o output é gravado.

> [!atencao] O cofre pode sortear sozinho
>
> No RDS, `manage_master_user_password = true` faz a AWS criar, guardar e **trocar** a senha sem ela passar pelo Terraform. Quando existir uma opção assim, use.
