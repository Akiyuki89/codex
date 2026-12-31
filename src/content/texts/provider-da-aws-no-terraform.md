> [!definicao]
>
> O provider **`aws`** traduz os seus blocos em chamadas à AWS. Ele precisa saber **quem é você**, em **qual região** e, de preferência, em **qual conta** é permitido mexer.

> [!analogia] O crachá e o andar
>
> Na portaria, você mostra o crachá e diz o andar. Quem tem crachá de **vários prédios** precisa de mais um cuidado: conferir em qual prédio entrou, antes de mudar os móveis de lugar.

```animacao
cracha-e-o-andar-terraform
```

## Entrar

O caminho atual, para pessoas, é o login pelo navegador:

```bash
aws configure sso
aws sso login --profile ipe-producao
export AWS_PROFILE=ipe-producao
aws sts get-caller-identity
```

A credencial vence em algumas horas, e não há chave para esquecer em um arquivo. Nos robôs, o equivalente é o [OIDC](/conceitos/oidc-para-o-terraform).

## Configurar

```hcl main.tf
terraform {
  required_version = ">= 1.11"

  required_providers {
    aws = {
      source  = "hashicorp/aws"
      version = "~> 6.0"
    }
  }
}

provider "aws" {
  region              = "sa-east-1"
  allowed_account_ids = ["123456789012"]

  default_tags {
    tags = {
      projeto    = "loja"
      criado-por = "terraform"
    }
  }
}

data "aws_caller_identity" "eu" {}
data "aws_region" "aqui" {}

output "onde_estou" {
  value = "conta ${data.aws_caller_identity.eu.account_id}, região ${data.aws_region.aqui.region}"
}
```

```text terraform apply
onde_estou = "conta 123456789012, região sa-east-1"
```

## O cinto de segurança

Troque o número da conta permitida e veja:

```text terraform plan, na conta errada
│ Error: AWS account ID not allowed: 123456789012
```

Ele para **antes** de ler qualquer coisa. Uma linha que evita o pior dia do ano.

## Em qual ordem ele procura o login

**O primeiro que achar, usa**

```fluxo
O que está escrito no bloco provider
Variáveis AWS_ACCESS_KEY_ID e AWS_SECRET_ACCESS_KEY
O perfil de AWS_PROFILE, incluindo o SSO
O papel da máquina: EC2, ECS ou Lambda
```

Variáveis antigas, esquecidas no terminal, ganham do perfil. Se ele insiste em entrar com outra pessoa, rode `env | grep AWS`.

## Entrar em outra conta

```hcl exemplo
provider "aws" {
  region = "sa-east-1"

  assume_role {
    role_arn = "arn:aws:iam::210987654321:role/terraform"
  }
}
```

Você entra na sua conta e **veste** um papel na outra. É o jeito comum em empresas com uma conta por ambiente.

> [!sim] Uma conta de estudo separada
>
> Crie um alerta de gasto antes do primeiro recurso. O AWS Budgets avisa por e-mail.

> [!nao] `access_key` dentro do arquivo `.tf`
>
> Robôs varrem o GitHub em minutos atrás disso, e a conta aparece com centenas de servidores minerando moeda.

> [!atencao] Este módulo usa um emulador
>
> Os exemplos da AWS nesta trilha rodaram em um emulador local, sem conta real. O código é o mesmo; tempos, preços e limites da nuvem de verdade são outros.
