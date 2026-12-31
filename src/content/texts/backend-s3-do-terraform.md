> [!definicao]
>
> O **backend `s3`** guarda o estado em um bucket da AWS. Com `use_lockfile`, ele também guarda ali um arquivo de **trava**, que impede dois `apply` ao mesmo tempo.

> [!analogia] O diário na sala dos professores
>
> O diário de classe fica em um armário da escola. Quem pega pendura um **cartão “em uso”** na porta. Antes, o cartão ficava em outro prédio (o DynamoDB). Agora fica no próprio armário.

```animacao
diario-em-uso-terraform
```

## O ovo e a galinha

O bucket precisa existir **antes**. Ele se cria uma vez, em um projeto pequeno só para isso, com estado local:

```hcl bucket/main.tf
terraform {
  required_providers {
    aws = {
      source  = "hashicorp/aws"
      version = "~> 6.0"
    }
  }
}

resource "aws_s3_bucket" "estado" {
  bucket = "ipe-terraform-estado"

  lifecycle {
    prevent_destroy = true
  }
}

resource "aws_s3_bucket_versioning" "estado" {
  bucket = aws_s3_bucket.estado.id

  versioning_configuration {
    status = "Enabled"
  }
}

resource "aws_s3_bucket_public_access_block" "estado" {
  bucket                  = aws_s3_bucket.estado.id
  block_public_acls       = true
  block_public_policy     = true
  ignore_public_acls      = true
  restrict_public_buckets = true
}
```

```text terraform apply
aws_s3_bucket.estado: Creation complete after 0s
aws_s3_bucket_public_access_block.estado: Creation complete after 0s
aws_s3_bucket_versioning.estado: Creation complete after 1s
Apply complete! Resources: 3 added, 0 changed, 0 destroyed.
```

Três peças: o bucket, o **histórico de versões** e o bloqueio de acesso público.

## Usar nos projetos

```hcl main.tf
terraform {
  required_version = ">= 1.11"

  backend "s3" {
    bucket       = "ipe-terraform-estado"
    key          = "producao/site.tfstate"
    region       = "sa-east-1"
    encrypt      = true
    use_lockfile = true
  }
}

resource "random_pet" "servidor" {}
```

```bash
terraform init
terraform apply
aws s3 ls s3://ipe-terraform-estado --recursive
```

```text saída
688 producao/site.tfstate
```

A `key` é o caminho do arquivo. **Uma por projeto e por ambiente.** Duas pastas com a mesma `key` apagam o trabalho uma da outra.

## Vindo do DynamoDB

Projetos antigos têm esta linha:

```hcl antigo
dynamodb_table = "terraform-lock"
```

Ela está obsoleta. Para trocar sem susto:

**Trocar a trava**

```fluxo
Acrescente use_lockfile = true e deixe a dynamodb_table
terraform init -reconfigure
Todos do time passam a usar a versão nova
Remova a dynamodb_table e rode o init de novo
Apague a tabela
```

## Quem pode acessar

O robô precisa ler e gravar o arquivo do estado, e também **criar e apagar** o arquivo de trava, que tem o mesmo nome com `.tflock` no fim.

> [!sim] Um bucket só para estados
>
> Separado dos arquivos do site, com poucas pessoas autorizadas.

> [!nao] Apagar o bucket junto com o projeto
>
> Por isso o `prevent_destroy`. O bucket do estado é a última coisa a sair.

> [!atencao] Versões antigas ocupam espaço
>
> Cada `apply` grava uma. Uma regra de ciclo de vida que apaga versões com mais de 90 dias resolve, e 90 dias bastam para qualquer arrependimento.
