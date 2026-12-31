> [!definicao]
>
> O **RDS** é um banco de dados em que a AWS cuida do servidor. No Terraform, a parte importante não é criar. É **não perder**.

> [!analogia] O álbum de família
>
> A casa pega fogo, e você compra outra. O álbum de fotos, não. Por isso ele fica em um **cofre à prova de fogo**, com cópias na casa da avó, e ninguém o joga fora sem perguntar duas vezes.

```animacao
album-na-casa-da-avo-terraform
```

## O código

```hcl main.tf
terraform {
  required_providers {
    aws = {
      source  = "hashicorp/aws"
      version = "~> 6.0"
    }
  }
}

resource "aws_vpc" "loja" {
  cidr_block = "10.0.0.0/16"
}

resource "aws_subnet" "privada" {
  count             = 2
  vpc_id            = aws_vpc.loja.id
  availability_zone = ["sa-east-1a", "sa-east-1c"][count.index]
  cidr_block        = cidrsubnet("10.0.0.0/16", 8, count.index + 10)
}

resource "aws_db_subnet_group" "loja" {
  name       = "loja"
  subnet_ids = aws_subnet.privada[*].id
}

resource "aws_security_group" "banco" {
  name        = "loja-banco"
  description = "PostgreSQL da loja"
  vpc_id      = aws_vpc.loja.id
}

resource "aws_db_instance" "loja" {
  identifier     = "loja"
  engine         = "postgres"
  engine_version = "17"
  instance_class = "db.t4g.micro"
  db_name        = "loja"

  allocated_storage     = 20
  max_allocated_storage = 100
  storage_type          = "gp3"
  storage_encrypted     = true

  username                    = "loja"
  manage_master_user_password = true

  db_subnet_group_name   = aws_db_subnet_group.loja.name
  vpc_security_group_ids = [aws_security_group.banco.id]
  publicly_accessible    = false
  multi_az               = false

  backup_retention_period   = 14
  deletion_protection       = true
  skip_final_snapshot       = false
  final_snapshot_identifier = "loja-final"

  lifecycle {
    prevent_destroy = true
  }
}

output "endereco" {
  value = aws_db_instance.loja.address
}
```

```text terraform apply
Apply complete! Resources: 6 added, 0 changed, 0 destroyed.
```

Na AWS de verdade, este `apply` leva de cinco a quinze minutos.

## As quatro travas

| Trava | Segura quem |
| --- | --- |
| `prevent_destroy` | O **Terraform**: nenhum plano consegue apagar |
| `deletion_protection` | **Qualquer pessoa**, até no painel |
| `final_snapshot_identifier` | Se apagar mesmo assim, fica uma cópia |
| `backup_retention_period` | Volta para qualquer minuto dos últimos 14 dias |

```text terraform destroy
│ Error: Instance cannot be destroyed
```

## O que causa parada

```ramos
O que você mudou?
allocated_storage para mais -> Sem parada
instance_class -> Alguns minutos fora
engine_version, a primeira parte -> Parada, e ensaie antes
identifier -> Só muda o nome e o endereço
storage_encrypted ou username -> RECRIA: banco vazio
```

Por padrão, mudanças com parada esperam a **janela de manutenção**. Com `apply_immediately = true`, acontecem na hora. Repare que o Terraform diz “aplicado” nos dois casos.

## A senha

Onde ela está? No Secrets Manager, e o Terraform só sabe o endereço:

```bash
aws secretsmanager get-secret-value --query SecretString --output text \
  --secret-id "$(terraform state show aws_db_instance.loja | grep -oE 'arn:aws:secretsmanager[^"]+')"
```

A AWS a troca sozinha, por padrão a cada sete dias. A aplicação deve **ler** o segredo quando conecta, e não guardar uma cópia para sempre.

## Pronto para a produção?

- `multi_az = true`: uma cópia em outra zona, que assume se a primeira cair. Dobra o preço.
- `performance_insights_enabled = true`: mostra qual consulta pesa.
- Um alarme para disco acima de 80%.

> [!sim] Teste a volta
>
> Uma vez por trimestre, restaure uma cópia em outro banco e abra. Cópia nunca testada é esperança.

> [!nao] `skip_final_snapshot = true` copiado de um tutorial
>
> Serve para o laboratório. Em produção, um `destroy` errado leva tudo, sem volta.

> [!atencao] O Terraform não cria tabelas
>
> Ele cuida do banco como **servidor**. Tabelas e colunas são das migrações da aplicação.
