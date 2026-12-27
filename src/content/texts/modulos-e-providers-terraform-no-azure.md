> [!definicao]
>
> Um **módulo** é uma pasta de Terraform reutilizável, com entradas e saídas. Os **providers** são os tradutores entre o Terraform e o Azure.

> [!analogia] Combo da lanchonete
>
> Você não pede pão, carne, alface e ponto do sal. Pede **"o número 3, grande"**. O módulo é o número 3: a cozinha sabe o resto, e todos saem **iguais**.

```animacao
numero-tres
```

## Um módulo que vale a pena

```arvore
infra/
├── modulos/
│   └── storage-seguro/
│       ├── main.tf
│       ├── variables.tf
│       ├── outputs.tf
│       └── tests/
└── ambientes/
    ├── dev/
    └── prod/
```

```hcl modulos/storage-seguro/main.tf
variable "nome" {
  type = string

  validation {
    condition     = can(regex("^[a-z0-9]{3,24}$", var.nome))
    error_message = "Use de 3 a 24 letras minúsculas e números."
  }
}

variable "grupo" {
  type = object({ name = string, location = string })
}

variable "critico" {
  type        = bool
  default     = false
  description = "Dados que não podem se perder: três zonas e 30 dias de lixeira"
}

resource "azurerm_storage_account" "isto" {
  name                            = var.nome
  resource_group_name             = var.grupo.name
  location                        = var.grupo.location
  account_tier                    = "Standard"
  account_replication_type        = var.critico ? "ZRS" : "LRS"
  shared_access_key_enabled       = false
  allow_nested_items_to_be_public = false

  blob_properties {
    versioning_enabled = var.critico

    delete_retention_policy {
      days = var.critico ? 30 : 7
    }
  }
}

output "id" {
  value = azurerm_storage_account.isto.id
}
```

Repare na entrada: `critico`, uma **decisão**, e não quinze opções técnicas. Módulo que repassa todas as opções do recurso só acrescenta uma camada.

## Testar sem criar nada

```hcl modulos/storage-seguro/tests/seguro.tftest.hcl
mock_provider "azurerm" {}

variables {
  nome  = "stteste01"
  grupo = { name = "rg-teste", location = "brazilsouth" }
}

run "critico_usa_tres_zonas" {
  command = plan

  variables {
    critico = true
  }

  assert {
    condition     = azurerm_storage_account.isto.account_replication_type == "ZRS"
    error_message = "Dado crítico precisa de ZRS"
  }
}

run "recusa_nome_invalido" {
  command = plan

  variables {
    nome = "Nome-Ruim"
  }

  expect_failures = [var.nome]
}
```

```bash
terraform test
```

## Quando o azurerm ainda não tem

O **azapi** fala direto com a API do Azure, então alcança o que saiu ontem:

```hcl azapi.tf
resource "azapi_update_resource" "cofre" {
  type        = "Microsoft.KeyVault/vaults@2024-11-01"
  resource_id = azurerm_key_vault.loja.id

  body = {
    properties = {
      enabledForTemplateDeployment = false
    }
  }
}
```

Use-o como **ponte**: quando o azurerm ganhar suporte, troque.

## Versões

```hcl versoes.tf
terraform {
  required_version = ">= 1.12"

  required_providers {
    azurerm = {
      source  = "hashicorp/azurerm"
      version = "~> 5.16" # aceita 5.17, e não 6.0
    }
  }
}
```

> [!atencao] A versão 5 mudou muita coisa
>
> Exemplos da 3 e da 4 quebram: argumentos ganharam o final `_enabled`, vários passaram a pedir IDs, e o registro de serviços na assinatura deixou de ser automático. Leia o guia de atualização, suba **uma principal por vez** e só aplique com um `plan` sem surpresas.

> [!sim] Renomeou? Conte ao Terraform
>
> Um bloco `moved { from = ..., to = ... }` evita que ele **apague e recrie** só porque você mudou o nome no código.
