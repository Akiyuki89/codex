> [!definicao]
>
> O **TFLint** lê o código e aponta erros e maus hábitos. Com o plugin da nuvem, ele sabe, por exemplo, que `t9.micro` não existe.

> [!analogia] O guia que mora na cidade
>
> O mapa mostra que a rua existe. O guia diz: “essa rua existe, mas **não tem número 900**”. Melhor saber antes de pegar o táxi.

```animacao
rua-sem-numero-terraform
```

## Um código que passa no validate

```hcl main.tf
terraform {
  required_providers {
    aws = {
      source  = "hashicorp/aws"
      version = "~> 6.0"
    }
  }
}

variable "regiao" {}

variable "sobrou" {
  type = string
}

resource "aws_instance" "web" {
  ami           = "ami-0abc1234def567890"
  instance_type = "t9.micro"
}

output "regiao" {
  value = "${var.regiao}"
}
```

```hcl .tflint.hcl
plugin "terraform" {
  enabled = true
  preset  = "all"
}
```

```bash
tflint
```

```text saída
linha 1: Warning - terraform "required_version" attribute is required (terraform_required_version)
linha 10: Warning - `regiao` variable has no type (terraform_typed_variables)
linha 12: Warning - variable "sobrou" is declared but not used (terraform_unused_declarations)
linha 22: Warning - Interpolation-only expressions are deprecated (terraform_deprecated_interpolation)
```

Foram dez avisos; mostro os quatro mais úteis (os outros pedem descrições e arquivos separados). E nada sobre a máquina `t9.micro`. Para isso, ele precisa conhecer a AWS.

## Ensinar a nuvem a ele

```hcl .tflint.hcl
plugin "terraform" {
  enabled = true
  preset  = "recommended"
}

plugin "aws" {
  enabled = true
  version = "0.50.0"
  source  = "github.com/terraform-linters/tflint-ruleset-aws"
}
```

```bash
tflint --init
tflint
```

O `--init` baixa o plugin. A partir daí, uma máquina inexistente vira erro na sua tela, e não meia hora depois, no `apply`. Há plugins também para Google Cloud e Azure. Confira a versão atual na página de cada um.

## O que cada ferramenta pega

| | `validate` | TFLint | [Trivy](/conceitos/trivy-e-checkov-no-terraform) |
| --- | --- | --- | --- |
| Argumento que não existe | Sim | | |
| Tipo de máquina inventado | | Sim, com plugin | |
| Variável sem uso | | Sim | |
| Banco com endereço público | | | Sim |

As três são rápidas, e uma não substitui a outra.

## Ajustar as regras

```hcl .tflint.hcl
rule "terraform_naming_convention" {
  enabled = true
  format  = "snake_case"
}

rule "terraform_unused_declarations" {
  enabled = false
}
```

Para uma exceção em uma linha só, com o motivo:

```hcl exemplo
# tflint-ignore: aws_instance_invalid_type  (tipo novo, o plugin ainda não conhece)
instance_type = "m9g.large"
```

> [!sim] Use `--recursive` no CI
>
> Ele entra em cada pasta e módulo do repositório.

> [!nao] Preset `all` em um projeto antigo
>
> São centenas de avisos de estilo. Comece com `recommended`.

> [!atencao] `tflint --fix`
>
> Conserta sozinho o que é mecânico, como a interpolação à toa da última linha. Leia o resultado antes de gravar o commit.
