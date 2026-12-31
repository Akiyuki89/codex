> [!definicao]
>
> Uma **biblioteca de módulos** é o lugar onde a empresa guarda as suas receitas de infraestrutura, testadas e com versão, para os times usarem.

> [!analogia] O almoxarifado com etiqueta
>
> Cada caixa tem o nome, a **versão**, um desenho de como montar e o carimbo “testado”. Quem precisa pega a caixa. Ninguém fabrica o parafuso de novo, e ninguém recebe um parafuso diferente **sem saber**.

```animacao
almoxarifado-com-carimbo-terraform
```

## A árvore

```arvore
modulos/
  .github/
    workflows/
      testar.yml
  bucket/
    main.tf
    variables.tf
    outputs.tf
    README.md  # terraform-docs
    CHANGELOG.md
    exemplos/
      simples/
        main.tf
    tests/
      bucket.tftest.hcl
  fila/
    main.tf  # e os mesmos arquivos
```

## Um módulo completo

```hcl bucket/main.tf
terraform {
  required_version = ">= 1.11"

  required_providers {
    aws = {
      source  = "hashicorp/aws"
      version = ">= 6.0"
    }
  }
}

resource "aws_s3_bucket" "este" {
  bucket = "ipe-${var.ambiente}-${var.nome}"
}

resource "aws_s3_bucket_public_access_block" "este" {
  bucket                  = aws_s3_bucket.este.id
  block_public_acls       = true
  block_public_policy     = true
  ignore_public_acls      = true
  restrict_public_buckets = true
}

resource "aws_s3_bucket_versioning" "este" {
  bucket = aws_s3_bucket.este.id
  versioning_configuration {
    status = var.ambiente == "producao" ? "Enabled" : "Suspended"
  }
}
```

```hcl bucket/variables.tf
variable "nome" {
  type        = string
  description = "Nome curto, em minúsculas. O prefixo da empresa é automático."
}

variable "ambiente" {
  type        = string
  description = "dev, homologacao ou producao. Em produção, guarda versões."

  validation {
    condition     = contains(["dev", "homologacao", "producao"], var.ambiente)
    error_message = "Use dev, homologacao ou producao."
  }
}
```

```hcl bucket/outputs.tf
output "arn" {
  description = "Para usar em políticas de acesso."
  value       = aws_s3_bucket.este.arn
}
```

Repare na faixa **larga** (`>= 6.0`). Um módulo que exige `= 6.75.0` impede quem o usa de atualizar.

## O teste

```hcl bucket/tests/bucket.tftest.hcl
mock_provider "aws" {}

run "nome_no_padrao" {
  command = plan
  variables {
    nome     = "fotos"
    ambiente = "dev"
  }
  assert {
    condition     = aws_s3_bucket.este.bucket == "ipe-dev-fotos"
    error_message = "Nome fora do padrão."
  }
}

run "producao_guarda_versoes" {
  command = plan
  variables {
    nome     = "fotos"
    ambiente = "producao"
  }
  assert {
    condition     = aws_s3_bucket_versioning.este.versioning_configuration[0].status == "Enabled"
    error_message = "Produção precisa de versões."
  }
}

run "recusa_ambiente_inventado" {
  command = plan
  variables {
    nome     = "fotos"
    ambiente = "prod"
  }
  expect_failures = [var.ambiente]
}
```

```text terraform test, na pasta bucket
tests/bucket.tftest.hcl... in progress
  run "nome_no_padrao"... pass
  run "producao_guarda_versoes"... pass
  run "recusa_ambiente_inventado"... pass
tests/bucket.tftest.hcl... tearing down
tests/bucket.tftest.hcl... pass
Success! 3 passed, 0 failed.
```

Sem nuvem, sem custo, em segundos.

## O CI

```yaml .github/workflows/testar.yml
name: Testar

on:
  pull_request:

permissions:
  contents: read

jobs:
  descobrir:
    runs-on: ubuntu-latest
    outputs:
      modulos: ${{ steps.lista.outputs.modulos }}
    steps:
      - uses: actions/checkout@v7
        with:
          fetch-depth: 0
      - id: lista
        env:
          BASE: origin/${{ github.base_ref }}
        run: |
          modulos=$(git diff --name-only "$BASE"... -- '*/*' ':!.github' |
            cut -d/ -f1 | sort -u | jq -Rnc '[inputs]')
          echo "modulos=$modulos" >> "$GITHUB_OUTPUT"

  testar:
    needs: descobrir
    if: needs.descobrir.outputs.modulos != '[]'
    runs-on: ubuntu-latest
    strategy:
      fail-fast: false
      matrix:
        modulo: ${{ fromJSON(needs.descobrir.outputs.modulos) }}
    defaults:
      run:
        working-directory: ${{ matrix.modulo }}
    steps:
      - uses: actions/checkout@v7
      - uses: hashicorp/setup-terraform@v4
        with:
          terraform_version: 1.17.3
      - run: terraform fmt -check -recursive
      - run: terraform init -backend=false
      - run: terraform validate
      - run: terraform test
```

```text actionlint
nenhum problema
```

O primeiro job descobre **quais pastas mudaram**; o segundo testa só essas.

## Publicar

```bash
git tag bucket/v1.0.0
git push origin bucket/v1.0.0
```

A etiqueta leva o nome do módulo. Assim, `bucket` pode estar na 3 e `fila` na 1. Quem usa:

```hcl exemplo
module "fotos" {
  source   = "git::https://github.com/ipe/modulos.git//bucket?ref=bucket/v1.0.0"
  nome     = "fotos"
  ambiente = "producao"
}
```

## Mudanças que quebram

**Subir para a 2.0.0 sem brigar com ninguém**

```fluxo
Escreva no CHANGELOG o que muda e o que fazer
Se um endereço mudou, inclua blocos moved no módulo
Publique bucket/v2.0.0
Avise e ajude o primeiro time a atualizar
Mantenha correções na 1.x por um prazo combinado
```

> [!sim] Todo módulo tem um dono
>
> Um nome no CODEOWNERS. Módulo sem dono apodrece, e ninguém confia mais na biblioteca.

> [!nao] Começar com vinte módulos
>
> Comece com **um**, o mais repetido. Os outros aparecem quando alguém pedir pela terceira vez.

> [!atencao] Precisa de um registro privado?
>
> Com Git, `version = "~> 1.0"` não funciona: é preciso escrever a versão exata. Se isso começar a doer, o HCP Terraform, o GitLab e outros oferecem registro privado.
