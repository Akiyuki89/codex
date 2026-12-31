> [!definicao]
>
> Um **alias** é o apelido de uma segunda configuração do mesmo provider. Com ele, um projeto fala com duas regiões ou duas contas ao mesmo tempo.

> [!analogia] Dois celulares no bolso
>
> A mesma pessoa, com o celular **pessoal** e o do **trabalho**. Quando ninguém diz nada, ela atende pelo pessoal. Para ligar do outro, você avisa: “usa o do trabalho”.

```animacao
dois-celulares-terraform
```

## Duas regiões

```hcl main.tf
terraform {
  required_providers {
    aws = {
      source  = "hashicorp/aws"
      version = "~> 6.0"
    }
  }
}

provider "aws" {
  region = "sa-east-1"
}

provider "aws" {
  alias  = "virginia"
  region = "us-east-1"
}

resource "aws_sns_topic" "avisos" {
  name = "ipe-avisos"
}

resource "aws_sns_topic" "avisos_eua" {
  provider = aws.virginia
  name     = "ipe-avisos"
}
```

O primeiro não disse nada: vai para São Paulo. O segundo escolheu `aws.virginia`, **sem aspas**.

```bash
terraform state show aws_sns_topic.avisos_eua
```

```text os dois endereços
    arn                                      = "arn:aws:sns:sa-east-1:123456789012:ipe-avisos"
    arn                                      = "arn:aws:sns:us-east-1:123456789012:ipe-avisos"
```

O endereço (`arn`) mostra a região de cada um.

## Quando aparece

- **Certificado do CloudFront.** Ele só aceita certificados criados em `us-east-1`, mesmo que o resto esteja em São Paulo.
- **Cópia de segurança em outra região.**
- **Contas separadas.** Uma conta cuida do DNS; outra, da aplicação:

```hcl outra conta
provider "aws" {
  alias  = "dns"
  region = "sa-east-1"

  assume_role {
    role_arn = "arn:aws:iam::111122223333:role/terraform-dns"
  }
}
```

## No provider da AWS, há um atalho

Desde a versão 6, quase todo recurso da AWS aceita `region` direto. Para só trocar a região de um recurso, o alias ficou dispensável:

```hcl atalho da AWS
resource "aws_sns_topic" "avisos_eua" {
  region = "us-east-1"
  name   = "ipe-avisos"
}
```

Para **contas** diferentes, o alias continua sendo o caminho.

> [!nao] Alias com nome de ambiente
>
> `aws.producao` e `aws.teste` no mesmo projeto deixam produção a uma palavra de distância. Separe os [ambientes](/conceitos/ambientes-no-terraform).

> [!atencao] Não remova o alias antes do recurso
>
> Para destruir um recurso, o Terraform precisa do provider dele. Apague o recurso, aplique, e só depois apague o bloco `provider`.
