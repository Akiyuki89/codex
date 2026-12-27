> [!definicao]
>
> A **cola** do Terraform com o provider `azurerm` 5. A explicação está em [Terraform no Azure](/conceitos/terraform-no-azure).

## Comandos

| Quero | Comando |
| --- | --- |
| Baixar providers | `terraform init` |
| Subir a versão dentro da regra | `terraform init -upgrade` |
| Formatar | `terraform fmt -recursive` |
| Conferir | `terraform validate` |
| Ver a mudança | `terraform plan` |
| Guardar e aplicar **aquele** plano | `terraform plan -out=plano.bin`, depois `terraform apply plano.bin` |
| Alguém mexeu por fora? | `terraform plan -refresh-only` |
| Recriar um recurso | `terraform apply -replace=azurerm_linux_virtual_machine.web` |
| Testar o módulo | `terraform test` |
| Listar o que está no estado | `terraform state list` |
| Esquecer sem apagar | Bloco `removed`, com `destroy = false` |
| Soltar uma trava morta | `terraform force-unlock ID` |

## Ler o plano

| Sinal | Quer dizer |
| --- | --- |
| `+` | Criar |
| `~` | Mudar no lugar |
| `-` | **Apagar** |
| `-/+` | **Apagar e criar de novo**: procure `forces replacement` |

## O começo de todo projeto

```hcl main.tf
terraform {
  required_version = ">= 1.12"

  required_providers {
    azurerm = {
      source  = "hashicorp/azurerm"
      version = "~> 5.16"
    }
  }
}

provider "azurerm" {
  features {}
  subscription_id                 = var.subscription_id
  resource_provider_registrations = "core"
  storage_use_azuread             = true
}
```

## Os nomes têm regras

| Recurso | Regra |
| --- | --- |
| Storage Account | 3 a 24, **só** minúsculas e números, único no mundo |
| Key Vault | 3 a 24, letras, números e hífen, único no mundo |
| Container Registry | 5 a 50, **só** letras e números, único no mundo |
| App Service, Function | Único no mundo, vira endereço |
| Sub-redes especiais | `AzureBastionSubnet`, `AzureFirewallSubnet`, `GatewaySubnet` |

## Blocos de proteção

```hcl protecao.tf
resource "azurerm_resource_group" "banco" {
  name     = "rg-banco-prod"
  location = "brazilsouth"

  lifecycle {
    prevent_destroy = true
  }
}

resource "azurerm_management_lock" "banco" {
  name       = "nao-apagar"
  scope      = azurerm_resource_group.banco.id
  lock_level = "CanNotDelete"
}

moved {
  from = azurerm_resource_group.dados
  to   = azurerm_resource_group.banco
}
```

## O erro e o conserto

| Mensagem | Conserto |
| --- | --- |
| `subscription ID could not be determined` | `subscription_id` ou `ARM_SUBSCRIPTION_ID` |
| `MissingSubscriptionRegistration` | `resource_provider_registrations` ou `az provider register` |
| `already exists - to be managed via Terraform` | Bloco `import` |
| `AuthorizationFailed` logo após criar o papel | Espere: papéis demoram minutos |
| `403` ao ler um Storage sem chave | `storage_use_azuread = true` e um papel de **dados** |
| `Error acquiring the state lock` | Veja quem está aplicando |
| Nome de cofre já usado | Ele está no *soft delete*: recupere ou espere |

> [!atencao] Tutorial antigo
>
> Exemplos da versão 3 ou 4 falham no `validate` com *Unsupported argument*. Olhe a documentação da versão **que está no seu** `.terraform.lock.hcl`.
