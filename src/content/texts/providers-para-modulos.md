> [!definicao]
>
> Um módulo **declara** de quais providers precisa. A **configuração** (região, conta) fica na pasta raiz e é entregue a ele.

> [!analogia] O pintor contratado
>
> O pintor avisa: “preciso de uma escada e de tinta”. **Você** decide qual tinta. Se ele trouxesse a tinta dele, sua casa seria sempre da cor que ele gosta.

```animacao
pintor-e-a-tinta-terraform
```

## O que vai no módulo

```hcl modulos/bucket/main.tf
terraform {
  required_providers {
    aws = {
      source  = "hashicorp/aws"
      version = ">= 6.0"
    }
  }
}

variable "nome" {
  type = string
}

resource "aws_s3_bucket" "este" {
  bucket = var.nome
}

output "regiao" {
  value = aws_s3_bucket.este.bucket_region
}
```

Só a exigência, com uma faixa **larga** (`>=`). Quem fixa a versão exata é a raiz.

## Duas regiões, o mesmo módulo

```hcl main.tf
provider "aws" {
  region = "sa-east-1"
}

provider "aws" {
  alias  = "virginia"
  region = "us-east-1"
}

module "brasil" {
  source = "./modulos/bucket"
  nome   = "ipe-brasil"
}

module "eua" {
  source = "./modulos/bucket"
  nome   = "ipe-eua"

  providers = {
    aws = aws.virginia
  }
}

output "regioes" {
  value = [module.brasil.regiao, module.eua.regiao]
}
```

```text terraform apply
Outputs:
regioes = [
  "sa-east-1",
  "us-east-1",
]
```

O primeiro recebeu o padrão sem pedir. No segundo, “o `aws` lá de dentro é o meu `aws.virginia`”.

## Um módulo que precisa de dois

O CloudFront exige certificado em `us-east-1`, mesmo que o site esteja no Brasil:

```hcl modulos/site/main.tf (trecho)
terraform {
  required_providers {
    aws = {
      source                = "hashicorp/aws"
      version               = ">= 6.0"
      configuration_aliases = [aws.certificado]
    }
  }
}

resource "aws_acm_certificate" "site" {
  provider          = aws.certificado
  domain_name       = var.dominio
  validation_method = "DNS"
}
```

```hcl a chamada
module "site" {
  source  = "./modulos/site"
  dominio = "ipe.exemplo.com"

  providers = {
    aws             = aws
    aws.certificado = aws.virginia
  }
}
```

Quem esquece de passar recebe um erro claro, em vez de um certificado na região errada.

## Só trocar a região

No provider da AWS, desde a versão 6, a maioria dos recursos aceita `region` direto no bloco. Um módulo pode receber `var.regiao` e dispensar o `alias`. Para **contas** diferentes, o `alias` continua necessário.

> [!nao] Bloco `provider` dentro do módulo
>
> Além de proibir `for_each`, cria uma armadilha: ao apagar a chamada do módulo, some junto o provider que saberia destruir os recursos dele.

> [!atencao] Módulo sem required_providers
>
> Para os da HashiCorp, o Terraform adivinha a origem. Para os outros, ele procura em `hashicorp/nome` e não acha. O erro aparece no `init` e confunde bastante gente.
