> [!definicao]
>
> O arquivo de estado merece a mesma proteção do banco de dados. Ele contém **segredos** e é o **mapa** de tudo que você tem.

> [!analogia] O cofre do banco
>
> Não é só uma porta grossa. Há a **lista de quem entra**, a **câmera** que grava, a **segunda chave** com o gerente e o **recibo** de cada abertura. Se uma falha, sobram as outras.

```animacao
cofre-com-camera-terraform
```

## As seis camadas

| Camada | Protege contra |
| --- | --- |
| Bloqueio de acesso público | O bucket aberto por engano |
| Criptografia com KMS | Quem lê o bucket sem ter a chave |
| Permissão por caminho | O time errado mexendo na produção |
| Só com TLS | Alguém no meio do caminho |
| Versões | Arquivo apagado ou estragado |
| Registro de acesso | Não saber quem leu |

## O bucket completo

```hcl main.tf
terraform {
  required_providers {
    aws = {
      source  = "hashicorp/aws"
      version = "~> 6.0"
    }
  }
}

resource "aws_kms_key" "estado" {
  description         = "Abre o estado do Terraform"
  enable_key_rotation = true
}

resource "aws_s3_bucket" "estado" {
  bucket = "ipe-terraform-estado"
  lifecycle {
    prevent_destroy = true
  }
}

resource "aws_s3_bucket_public_access_block" "estado" {
  bucket                  = aws_s3_bucket.estado.id
  block_public_acls       = true
  block_public_policy     = true
  ignore_public_acls      = true
  restrict_public_buckets = true
}

resource "aws_s3_bucket_versioning" "estado" {
  bucket = aws_s3_bucket.estado.id
  versioning_configuration {
    status = "Enabled"
  }
}

resource "aws_s3_bucket_server_side_encryption_configuration" "estado" {
  bucket = aws_s3_bucket.estado.id
  rule {
    apply_server_side_encryption_by_default {
      sse_algorithm     = "aws:kms"
      kms_master_key_id = aws_kms_key.estado.arn
    }
    bucket_key_enabled = true
  }
}

data "aws_iam_policy_document" "so_tls" {
  statement {
    effect    = "Deny"
    actions   = ["s3:*"]
    resources = [aws_s3_bucket.estado.arn, "${aws_s3_bucket.estado.arn}/*"]

    principals {
      type        = "*"
      identifiers = ["*"]
    }
    condition {
      test     = "Bool"
      variable = "aws:SecureTransport"
      values   = ["false"]
    }
  }
}

resource "aws_s3_bucket_policy" "estado" {
  bucket = aws_s3_bucket.estado.id
  policy = data.aws_iam_policy_document.so_tls.json
}
```

```text terraform apply
Apply complete! Resources: 6 added, 0 changed, 0 destroyed.
```

```text aws s3api get-bucket-encryption
aws:kms	True
```

`bucket_key_enabled` reduz as chamadas ao KMS, e com elas a conta.

## Quem mexe em quê

A permissão pode olhar o **caminho** do arquivo:

```hcl exemplo
statement {
  actions = ["s3:GetObject", "s3:PutObject"]
  resources = [
    "arn:aws:s3:::ipe-terraform-estado/homologacao/*",
  ]
}

statement {
  actions   = ["s3:DeleteObject"]
  resources = ["arn:aws:s3:::ipe-terraform-estado/homologacao/*.tflock"]
}
```

O time grava na homologação e só consegue apagar a [trava](/conceitos/trava-do-state). Some a isso a permissão de usar a chave KMS.

## Criptografar antes de enviar

O **OpenTofu** consegue criptografar o arquivo na sua máquina, antes de mandar para o bucket. O Terraform não tem isso até a versão 1.17. É uma das diferenças reais [entre os dois](/conceitos/terraform-e-opentofu).

> [!nao] Confiar só na criptografia do bucket
>
> Ela protege o disco da Amazon. Quem tem permissão de leitura recebe o arquivo já aberto.

> [!atencao] Registro de leitura custa um pouco
>
> O CloudTrail registra leituras de objetos só se você ligar os *data events* daquele bucket. Ligue: são poucos acessos por dia, e é assim que se descobre um vazamento.
