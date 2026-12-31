> [!definicao]
>
> Criar um módulo é **mover** blocos que já funcionam para uma pasta e trocar o que muda por variáveis.

> [!analogia] A planta da casa que deu certo
>
> A primeira casa você construiu olhando o terreno. Ficou boa. Agora você **desenha a planta** dela, deixando em branco o número de quartos. A casa que já existe não precisa ser derrubada.

```animacao
planta-da-casa-terraform
```

## O ponto de partida

Este projeto está no ar:

```hcl main.tf
terraform {
  required_providers {
    aws = {
      source  = "hashicorp/aws"
      version = "~> 6.0"
    }
  }
}

resource "aws_s3_bucket" "fotos" {
  bucket = "ipe-fotos"
}

resource "aws_s3_bucket_versioning" "fotos" {
  bucket = aws_s3_bucket.fotos.id
  versioning_configuration {
    status = "Enabled"
  }
}
```

## 1. A pasta

```hcl modulos/bucket/variables.tf
variable "nome" {
  type        = string
  description = "Nome do bucket, único no mundo inteiro."
}

variable "guardar_versoes" {
  type        = bool
  default     = true
  description = "Se deve guardar as versões antigas dos arquivos."
}
```

```hcl modulos/bucket/main.tf
resource "aws_s3_bucket" "este" {
  bucket = var.nome
}

resource "aws_s3_bucket_versioning" "este" {
  bucket = aws_s3_bucket.este.id
  versioning_configuration {
    status = var.guardar_versoes ? "Enabled" : "Suspended"
  }
}
```

```hcl modulos/bucket/outputs.tf
output "arn" {
  description = "Para usar em políticas de acesso."
  value       = aws_s3_bucket.este.arn
}
```

O nome `este` (em inglês, `this`) é um costume: dentro do módulo só há um, e o nome de verdade vem de quem chama.

## 2. A chamada

```hcl main.tf
terraform {
  required_providers {
    aws = {
      source  = "hashicorp/aws"
      version = "~> 6.0"
    }
  }
}

module "fotos" {
  source = "./modulos/bucket"

  nome = "ipe-fotos"
}
```

```text terraform plan
  # aws_s3_bucket.fotos will be destroyed
  # aws_s3_bucket_versioning.fotos will be destroyed
  # module.fotos.aws_s3_bucket.este will be created
  # module.fotos.aws_s3_bucket_versioning.este will be created
Plan: 2 to add, 0 to change, 2 to destroy.
```

Perigo: ele quer apagar o bucket e criar outro, porque o **endereço** mudou.

## 3. O aviso de mudança

```hcl moved.tf
moved {
  from = aws_s3_bucket.fotos
  to   = module.fotos.aws_s3_bucket.este
}

moved {
  from = aws_s3_bucket_versioning.fotos
  to   = module.fotos.aws_s3_bucket_versioning.este
}
```

```text terraform plan
  # aws_s3_bucket.fotos has moved to module.fotos.aws_s3_bucket.este
  # aws_s3_bucket_versioning.fotos has moved to module.fotos.aws_s3_bucket_versioning.este
Plan: 0 to add, 0 to change, 0 to destroy.
```

Nada recriado. Aplique, e está pronto para o segundo bucket:

```hcl exemplo
module "rascunhos" {
  source          = "./modulos/bucket"
  nome            = "ipe-rascunhos"
  guardar_versoes = false
}
```

## A receita, resumida

**De código a módulo**

```fluxo
Mova os blocos para modulos/nome
Valores que mudam viram variáveis
O que os outros usam vira output
Chame com um bloco module
Escreva os blocos moved
Rode init e plan: nada deve ser recriado
```

> [!nao] Bloco `provider` dentro do módulo
>
> Funciona, mas prende o módulo: ele não aceita mais `count` nem `for_each`, e removê-lo depois é difícil. [O provider fica na raiz](/conceitos/providers-para-modulos).

> [!atencao] Só vire variável o que muda
>
> Um módulo com 40 variáveis é mais difícil de usar que o recurso puro. Comece com duas ou três.
