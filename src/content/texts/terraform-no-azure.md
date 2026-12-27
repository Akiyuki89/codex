> [!definicao]
>
> O **Terraform** lê arquivos que descrevem a infraestrutura desejada, compara com o que existe e faz só a diferença. O tradutor entre ele e o Azure é o provider **azurerm**.

> [!analogia] A planta da casa
>
> Pelo Portal, você constrói **de memória**. Com Terraform, existe uma **planta**: dá para revisar antes da obra, construir outra igual ao lado e saber exatamente o que mudou desde o ano passado.

```animacao
planta-da-casa
```

## Os arquivos

```arvore
loja-infra/
├── versions.tf # versões travadas
├── provider.tf # como falar com o Azure
├── variables.tf # o que muda entre ambientes
├── main.tf # os recursos
└── outputs.tf # o que mostrar no fim
```

```hcl versions.tf
terraform {
  required_version = ">= 1.15"
  required_providers {
    azurerm = {
      source  = "hashicorp/azurerm"
      version = "~> 5.16"
    }
  }
}
```

```hcl provider.tf
provider "azurerm" {
  subscription_id = var.subscription_id

  # a versão 5 não registra nada sozinha: liste o que o projeto usa
  resource_providers_to_register = [
    "Microsoft.Network",
    "Microsoft.Storage",
  ]

  features {}
}
```

```hcl variables.tf
variable "subscription_id" {
  type        = string
  description = "Assinatura onde a infraestrutura será criada."
}

variable "ambiente" {
  type    = string
  default = "prod"

  validation {
    condition     = contains(["dev", "prod"], var.ambiente)
    error_message = "Use dev ou prod."
  }
}
```

```hcl main.tf
locals {
  tags = {
    projeto  = "loja"
    ambiente = var.ambiente
    dono     = "time-plataforma"
  }
}

resource "azurerm_resource_group" "loja" {
  name     = "rg-loja-${var.ambiente}"
  location = "brazilsouth"
  tags     = local.tags
}
```

```hcl outputs.tf
output "resource_group_id" {
  value = azurerm_resource_group.loja.id
}
```

## O ciclo

```fluxo
init: baixa o provider
plan: mostra o que faria
apply: faz
destroy: desfaz
```

```bash
az login
export TF_VAR_subscription_id=$(az account show --query id --output tsv)

terraform init
terraform plan -out plano
terraform apply plano
```

O `-out` guarda o plano aprovado. O `apply` executa **aquele** plano, e não outro calculado na hora.

## Como ler o plan

| Símbolo | Significa | Reação |
| --- | --- | --- |
| `+` | Criar | Confira os nomes |
| `~` | Alterar no lugar | Geralmente tranquilo |
| `-` | Apagar | **Pare e leia** |
| `-/+` | Apagar e criar de novo | **Pare e leia duas vezes**: um banco recriado volta vazio |

## Os dois tropeços do começo

> [!atencao] MissingSubscriptionRegistration
>
> Em uma assinatura nova, cada família de serviços precisa ser **registrada** uma vez. Até a versão 4, o provider fazia isso por você com dezenas delas. **A versão 5 não registra nenhuma.** Liste as que usa em `resource_providers_to_register`, como acima.

> [!atencao] subscription_id é obrigatório
>
> O provider não usa a assinatura ativa da CLI por conta própria. Informe por variável ou pelo ambiente, com `ARM_SUBSCRIPTION_ID`. A intenção é boa: evitar que você destrua o ambiente errado.

## Boas maneiras desde o dia 1

- Versione o `.terraform.lock.hcl`: ele garante que todos usem o mesmo provider.
- **Não** versione `terraform.tfstate` nem `.tfvars` com segredos. O estado guarda senhas em texto legível. Veja [estado remoto no Azure](/conceitos/terraform-state-no-azure).
- Criou por código? **Mude por código.** Alteração manual no Portal vira diferença no próximo `plan`, e o Terraform vai querer desfazê-la.
