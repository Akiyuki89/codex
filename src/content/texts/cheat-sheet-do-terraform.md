> [!definicao]
>
> Uma página para deixar aberta ao lado do editor. Cada bloco leva ao artigo que explica.

## O ciclo

```bash
terraform init                      # prepara a pasta
terraform fmt -recursive            # arruma a aparência
terraform validate                  # confere o código
terraform plan -out=p.tfplan        # mostra e guarda
terraform apply p.tfplan            # executa o que você leu
terraform destroy                   # apaga tudo
```

## Ler o plano

| Símbolo | Significa |
| --- | --- |
| `+` | Criar |
| `~` | Alterar no lugar |
| `-` | Apagar |
| `-/+` | **Apagar** e criar de novo |
| `<=` | Ler na hora do apply |

`# forces replacement` mostra a linha culpada. Mais em [ler o plano](/conceitos/terraform-plan).

## Os blocos

```hcl exemplo
terraform {
  required_version = "~> 1.17"
  required_providers {
    aws = { source = "hashicorp/aws", version = "~> 6.0" }
  }
  backend "s3" {
    bucket       = "ipe-estado"
    key          = "loja/producao.tfstate"
    region       = "sa-east-1"
    use_lockfile = true
  }
}

provider "aws" {
  region = "sa-east-1"
}

variable "copias" {
  type        = number
  default     = 2
  description = "Quantas cópias."
  validation {
    condition     = var.copias > 0
    error_message = "Precisa de ao menos uma."
  }
}

locals {
  nome = "ipe-loja"
}

data "aws_region" "aqui" {}

resource "aws_s3_bucket" "fotos" {
  bucket = "${local.nome}-fotos"
  lifecycle {
    prevent_destroy = true
  }
}

module "rede" {
  source = "./modulos/rede"
  nome   = local.nome
}

output "bucket" {
  value = aws_s3_bucket.fotos.id
}
```

## Citar valores

| Quero | Escrevo |
| --- | --- |
| Variável | `var.nome` |
| Local | `local.nome` |
| Recurso | `aws_s3_bucket.fotos.arn` |
| Data source | `data.aws_region.aqui.region` |
| Módulo | `module.rede.id` |
| Pasta do módulo | `path.module` |
| Workspace | `terraform.workspace` |

## Expressões

```hcl exemplo
var.producao ? 3 : 1                               # se, senão
"${var.nome}-api"                                  # juntar texto
[for s in var.nomes : upper(s)]                    # lista
{ for s in var.nomes : s => length(s) }            # mapa
[for s in var.nomes : s if s != "teste"]           # filtro
aws_instance.web[*].id                             # o id de todos
var.config.porta                                   # campo
try(var.config.porta, 80)                          # com reserva
```

## Repetir

| | Endereço | Use para |
| --- | --- | --- |
| `count = 3` | `web[0]` | Ligar e desligar, cópias idênticas |
| `for_each = toset([...])` | `web["ana"]` | Coisas com nome |
| `dynamic "bloco"` | | Blocos internos repetidos |

## Funções mais usadas

| Função | Exemplo | Resultado |
| --- | --- | --- |
| `merge` | `merge({a=1}, {b=2})` | Um mapa só |
| `lookup` | `lookup(m, "x", 0)` | Com reserva |
| `join`, `split` | `join("-", ["a","b"])` | `a-b` |
| `replace` | `replace("a.b", ".", "-")` | `a-b` |
| `cidrsubnet` | `cidrsubnet("10.0.0.0/16", 8, 2)` | `10.0.2.0/24` |
| `jsonencode` | `jsonencode({a=1})` | `{"a":1}` |
| `file`, `templatefile` | `templatefile("x.tpl", {n=1})` | O texto do arquivo |

Teste qualquer uma no [`terraform console`](/conceitos/terraform-console).

## Estado

```bash
terraform state list                       # o que existe
terraform state show aws_s3_bucket.fotos   # os campos de um
terraform state mv A B                     # mudou de nome
terraform state rm A                       # esquecer, sem apagar
terraform state pull > copia.json          # cópia de segurança
terraform force-unlock ID                  # soltar trava esquecida
```

Prefira os blocos, que passam por revisão:

```hcl exemplo
moved {
  from = aws_s3_bucket.antigo
  to   = aws_s3_bucket.fotos
}

import {
  to = aws_s3_bucket.fotos
  id = "ipe-loja-fotos"
}

removed {
  from = aws_s3_bucket.outro
  lifecycle {
    destroy = false
  }
}
```

## Opções que salvam

| Comando | Para quê |
| --- | --- |
| `plan -refresh-only` | O que mudou [por fora](/conceitos/detectar-e-corrigir-drift) |
| `plan -detailed-exitcode` | 0 igual, 2 diferente, 1 erro |
| `apply -replace=ENDERECO` | Recriar um que quebrou |
| `apply -lock-timeout=5m` | Esperar a trava |
| `init -upgrade` | Subir versões dentro da faixa |
| `init -migrate-state` | Levar o estado para outro backend |
| `-chdir=pasta` | Rodar em outra pasta |

## De onde vem o valor da variável

Do mais fraco ao mais forte: `default`, `TF_VAR_nome`, `terraform.tfvars`, `*.auto.tfvars`, `-var-file` e `-var`.

## Deu erro

| Mensagem | Olhe |
| --- | --- |
| `Inconsistent dependency lock file` | Rode `init` |
| `Error acquiring the state lock` | [Trava](/conceitos/trava-do-state) |
| `Saved plan is stale` | Faça outro plano |
| `Cycle` | [Dependência em círculo](/conceitos/erros-comuns-no-terraform) |
| `Invalid for_each argument` | Use `toset` ou um mapa |
| `AlreadyExists` | [Importe](/conceitos/importar-recursos-no-terraform) |
| Nada explica | `TF_LOG=DEBUG` |

## Antes do apply em produção

- [ ] Estou na pasta e na conta certas?
- [ ] Quantos `to destroy` há na última linha?
- [ ] Algum `must be replaced` em banco ou disco?
- [ ] O plano que vou aplicar é o que foi lido?
- [ ] Como eu desfaço?

> [!atencao] O resumo do resumo
>
> Escreva pouco, versione tudo, leia o plano e deixe o robô aplicar.
