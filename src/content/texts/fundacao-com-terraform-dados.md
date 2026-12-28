> [!definicao]
>
> **Recurso com memória** é o que guarda algo que não pode ser refeito: um banco, um bucket com arquivos. Um servidor sem memória se troca em minutos. Um banco trocado volta **vazio**.

> [!analogia] O aquário da sala
>
> Trocar o sofá é fácil: sai um, entra outro. O **aquário** é diferente. O vidro novo pode ser igual ao antigo, mas os peixes estavam no outro. Por isso, em dia de mudança, a caixa do aquário tem um aviso em cada lado, e quem carrega confere antes de levantar.

```animacao
aquario-da-sala-terraform
```

## O contrato

```hcl modulos/dados/contrato.tf
terraform {
  required_version = ">= 1.17"
  required_providers {
    aws = {
      source  = "hashicorp/aws"
      version = "~> 6.75"
    }
  }
}

variable "nome" {
  type        = string
  description = "Prefixo de tudo, como ipe-producao"
}

variable "rede" {
  type = object({
    versao      = number
    vpc         = string
    redes_dados = list(string)
  })
  description = "O contrato publicado pela camada de rede"
  validation {
    condition     = var.rede.versao == 1
    error_message = "Esta camada entende a versão 1 do contrato da rede."
  }
  validation {
    condition     = length(var.rede.redes_dados) >= 2
    error_message = "O banco precisa de sub-redes em duas zonas."
  }
}

variable "maquina" {
  type        = string
  description = "Tamanho do banco, como db.t4g.medium"
}

variable "critico" {
  type        = bool
  description = "Verdadeiro mantém um banco reserva em outra zona e 30 dias de cópias"
}

output "contrato" {
  description = "O que as outras camadas podem saber dos dados"
  value = {
    versao         = 1
    banco_endereco = aws_db_instance.banco.address
    banco_porta    = aws_db_instance.banco.port
    banco_nome     = aws_db_instance.banco.db_name
    banco_segredo  = one(aws_db_instance.banco.master_user_secret[*].secret_arn)
    banco_porteiro = aws_security_group.banco.id
    arquivos       = aws_s3_bucket.arquivos.bucket
    arquivos_arn   = aws_s3_bucket.arquivos.arn
  }
}
```

A camada diz com que **versão** do contrato da rede sabe trabalhar. Se um dia a rede publicar a versão 2 com outro formato, esta camada para com uma frase clara. Sem o número, ela tentaria continuar com um campo vazio.

Olhe também o que sai: endereço, porta, nome e **onde está** a senha. A senha, não.

## O banco e os arquivos

```hcl modulos/dados/main.tf
resource "aws_security_group" "banco" {
  name        = "${var.nome}-banco"
  description = "Porteiro do banco. Quem quer entrar declara a propria regra"
  vpc_id      = var.rede.vpc
  tags        = { Name = "${var.nome}-banco" }
}

resource "aws_db_subnet_group" "banco" {
  name       = "${var.nome}-banco"
  subnet_ids = var.rede.redes_dados
}

resource "aws_db_instance" "banco" {
  identifier     = "${var.nome}-banco"
  engine         = "postgres"
  engine_version = "18"
  instance_class = var.maquina
  db_name        = "cooperativa"
  username       = "dono"

  # A AWS cria a senha, guarda no Secrets Manager e a troca sozinha. O Terraform nunca a vê.
  manage_master_user_password = true

  allocated_storage     = 50
  max_allocated_storage = 500
  storage_type          = "gp3"
  storage_encrypted     = true

  db_subnet_group_name   = aws_db_subnet_group.banco.name
  vpc_security_group_ids = [aws_security_group.banco.id]
  publicly_accessible    = false
  multi_az               = var.critico

  backup_retention_period   = var.critico ? 30 : 3
  copy_tags_to_snapshot     = true
  deletion_protection       = true
  skip_final_snapshot       = false
  final_snapshot_identifier = "${var.nome}-banco-final"

  lifecycle {
    prevent_destroy = true
    # A AWS aplica correções pequenas sozinha. Sem isto, todo plano tentaria voltar a versão.
    ignore_changes = [engine_version]
  }
}

resource "aws_s3_bucket" "arquivos" {
  bucket_prefix = "${var.nome}-arquivos-"
  lifecycle {
    prevent_destroy = true
  }
}

# Este bucket já se chamou "fotos" no código. Mudou o nome, não o bucket.
moved {
  from = aws_s3_bucket.fotos
  to   = aws_s3_bucket.arquivos
}

resource "aws_s3_bucket_public_access_block" "arquivos" {
  bucket                  = aws_s3_bucket.arquivos.id
  block_public_acls       = true
  block_public_policy     = true
  ignore_public_acls      = true
  restrict_public_buckets = true
}

resource "aws_s3_bucket_versioning" "arquivos" {
  bucket = aws_s3_bucket.arquivos.id
  versioning_configuration {
    status = "Enabled"
  }
}

resource "aws_s3_bucket_lifecycle_configuration" "arquivos" {
  bucket     = aws_s3_bucket.arquivos.id
  depends_on = [aws_s3_bucket_versioning.arquivos]
  rule {
    id     = "versoes-antigas"
    status = "Enabled"
    filter {}
    noncurrent_version_expiration {
      noncurrent_days = 90
    }
    abort_incomplete_multipart_upload {
      days_after_initiation = 7
    }
  }
}
```

## A senha que ninguém digitou

O jeito mais comum é gerar a senha com `random_password` e passá-la ao banco. Funciona, e a senha fica escrita **em texto** dentro do estado. Quem lê o estado lê o banco.

Com `manage_master_user_password`, a AWS cria a senha, guarda no Secrets Manager e a troca de tempos em tempos. O Terraform só conhece o endereço do segredo. Conferimos no emulador: a senha existe, e uma busca por ela dentro do estado não acha nada.

## Quatro travas

| Trava | Quem impede | Quando não adianta |
| --- | --- | --- |
| `prevent_destroy` | O Terraform, ao planejar | Se o bloco inteiro sair do código, a trava sai junto |
| `deletion_protection` | A AWS, ao receber o pedido | Se alguém desligar antes |
| Cópia final obrigatória | A AWS, ao apagar | Salva os dados, e não o tempo parado |
| A [política](/conceitos/fundacao-com-terraform-mudancas) | O nosso `camada.sh` | Se alguém rodar o Terraform por fora |

A primeira linha surpreende muita gente. `prevent_destroy` mora **dentro** do bloco. Apague o bloco, ou mude o nome dele, e não resta ninguém para proibir. No próximo artigo sobre mudanças você vai ver isso acontecer.

## O que foi escolhido com calma

- **`ignore_changes = [engine_version]`**: a AWS aplica correções pequenas sozinha. Sem essa linha, todo plano tentaria voltar a versão.
- **`bucket_prefix`** no lugar de `bucket`: nomes de bucket são únicos no mundo todo. O sufixo evita brigar por um nome.
- **Versões por 90 dias**: apagou o arquivo errado? O anterior ainda está lá.
- **O porteiro sem regra.** O grupo `banco` nasce sem deixar ninguém entrar. Quem precisa entrar [declara a própria regra](/conceitos/fundacao-com-terraform-aplicacao).

> [!nao] Usar o dono do banco no programa
>
> O usuário `dono` cria e apaga tabelas. A loja precisa só ler e gravar. Crie um usuário menor para ela, com a ferramenta de migração do banco. O Terraform cuida do servidor, e não do que há dentro dele.

> [!atencao] Cópia que nunca voltou não é cópia
>
> `backup_retention_period = 30` guarda trinta dias. Falta provar que dá para **restaurar**. Marque um dia por trimestre, crie um banco a partir da cópia, conte as linhas e anote quanto tempo levou. É esse número que você vai dar quando alguém perguntar.
