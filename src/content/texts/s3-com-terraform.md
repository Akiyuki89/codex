> [!definicao]
>
> Um **bucket** guarda arquivos. No provider da AWS, o bucket é um recurso, e cada configuração dele é **outro** recurso.

> [!analogia] O depósito de aluguel
>
> Você aluga a sala. Depois decide, uma a uma: a fechadura, a câmera, a regra de **jogar fora o que está há mais de um ano**. Cada decisão é um papel separado no contrato.

```animacao
deposito-de-aluguel-terraform
```

## O conjunto

```hcl main.tf
terraform {
  required_providers {
    aws = {
      source  = "hashicorp/aws"
      version = "~> 6.0"
    }
  }
}

data "aws_caller_identity" "eu" {}

resource "aws_s3_bucket" "notas" {
  bucket = "loja-notas-${data.aws_caller_identity.eu.account_id}"
}

resource "aws_s3_bucket_public_access_block" "notas" {
  bucket                  = aws_s3_bucket.notas.id
  block_public_acls       = true
  block_public_policy     = true
  ignore_public_acls      = true
  restrict_public_buckets = true
}

resource "aws_s3_bucket_versioning" "notas" {
  bucket = aws_s3_bucket.notas.id
  versioning_configuration {
    status = "Enabled"
  }
}

resource "aws_s3_bucket_lifecycle_configuration" "notas" {
  bucket     = aws_s3_bucket.notas.id
  depends_on = [aws_s3_bucket_versioning.notas]

  rule {
    id     = "faxina"
    status = "Enabled"
    filter {}

    transition {
      days          = 90
      storage_class = "STANDARD_IA"
    }
    noncurrent_version_expiration {
      noncurrent_days = 30
    }
    abort_incomplete_multipart_upload {
      days_after_initiation = 7
    }
  }
}

output "bucket" {
  value = aws_s3_bucket.notas.bucket
}
```

```text terraform apply
Apply complete! Resources: 4 added, 0 changed, 0 destroyed.
bucket = "loja-notas-123456789012"
```

O número da conta no nome resolve a disputa por nomes: ninguém mais tem o seu.

## As versões, na prática

```bash
echo "valor 100" | aws s3 cp - s3://$(terraform output -raw bucket)/nota.txt
echo "valor 999" | aws s3 cp - s3://$(terraform output -raw bucket)/nota.txt
```

```text quantas versões existem?
nota.txt	True	10
nota.txt	False	10
```

A primeira continua lá. A regra de faxina a apaga depois de 30 dias.

## O que já vem pronto

Buckets criados hoje já são privados, criptografados e sem listas de acesso antigas. O bloco de acesso público é para que ninguém **mude isso** por engano.

## Dar acesso

```ramos
Quem precisa ler?
Um serviço meu na AWS -> Política no papel dele
Outra conta -> Política no bucket
O navegador de um cliente, um arquivo -> Endereço temporário assinado
O mundo inteiro, um site -> CloudFront na frente
```

## Apagar um bucket cheio

`terraform destroy` falha com `BucketNotEmpty`. Em laboratório, `force_destroy = true` manda esvaziar antes, incluindo as versões. Em produção, deixe `false`: essa recusa é uma proteção.

> [!sim] `abort_incomplete_multipart_upload` sempre
>
> Envios grandes interrompidos ficam ocupando espaço, e **não aparecem** na lista de arquivos. Você paga sem ver.

> [!nao] Usar `versioning { }` e `lifecycle_rule { }` dentro do bucket
>
> É a forma antiga, obsoleta há anos. Metade dos tutoriais ainda mostra assim.

> [!atencao] Não é um disco
>
> O S3 guarda arquivos inteiros, pela internet. Para um programa que abre e altera pedaços de arquivos, o que se quer é EBS ou EFS.
