> [!definicao]
>
> O **App Service** hospeda sites em um plano pago por mês. O **Container Apps** roda contêineres e cobra pelo uso. Os dois dão um endereço com HTTPS.

> [!analogia] Aluguel ou hotel
>
> No **aluguel**, você paga o mês cheio, usando ou não, e a casa está sempre pronta. No **hotel**, paga por noite. Para quem viaja pouco, o hotel. Para quem mora, o aluguel.

```animacao
aluguel-ou-hotel-terraform
```

## Qual dos dois?

```ramos
O que você tem?
Um site em Node, Python, PHP, Java ou .NET, com visita o dia todo -> App Service
Um contêiner com pouca visita, ou visita em ondas -> Container Apps
Vários serviços pequenos que conversam -> Container Apps
Preciso do Kubernetes completo -> AKS
```

## App Service

```hcl main.tf
terraform {
  required_providers {
    azurerm = {
      source  = "hashicorp/azurerm"
      version = "~> 5.0"
    }
  }
}

provider "azurerm" {
  features {}
}

resource "azurerm_resource_group" "loja" {
  name     = "rg-loja"
  location = "brazilsouth"
}

resource "azurerm_service_plan" "loja" {
  name                = "plan-loja"
  resource_group_name = azurerm_resource_group.loja.name
  location            = azurerm_resource_group.loja.location
  os_type             = "Linux"
  sku_name            = "B1"
}

resource "azurerm_linux_web_app" "loja" {
  name                = "app-loja-ipe"
  resource_group_name = azurerm_resource_group.loja.name
  location            = azurerm_service_plan.loja.location
  service_plan_id     = azurerm_service_plan.loja.id
  https_only          = true

  identity {
    type = "SystemAssigned"
  }

  site_config {
    always_on         = true
    health_check_path = "/saude"

    health_check_eviction_time_in_min = 5

    application_stack {
      node_version = "24-lts"
    }
  }

  app_settings = {
    AMBIENTE = "producao"
  }
}

output "site" {
  value = "https://${azurerm_linux_web_app.loja.default_hostname}"
}
```

O **plano** é a máquina, e é ele que custa. Vários sites cabem no mesmo.

## Container Apps

```hcl conteiner.tf
resource "azurerm_log_analytics_workspace" "loja" {
  name                = "log-loja"
  resource_group_name = azurerm_resource_group.loja.name
  location            = azurerm_resource_group.loja.location
  retention_in_days   = 30
}

resource "azurerm_container_app_environment" "loja" {
  name                       = "cae-loja"
  resource_group_name        = azurerm_resource_group.loja.name
  location                   = azurerm_resource_group.loja.location
  logs_destination           = "log-analytics"
  log_analytics_workspace_id = azurerm_log_analytics_workspace.loja.id
}

resource "azurerm_container_app" "api" {
  name                         = "ca-loja-api"
  resource_group_name          = azurerm_resource_group.loja.name
  container_app_environment_id = azurerm_container_app_environment.loja.id
  revision_mode                = "Single"

  template {
    min_replicas = 0
    max_replicas = 5

    container {
      name   = "api"
      image  = "mcr.microsoft.com/k8se/quickstart:latest"
      cpu    = 0.25
      memory = "0.5Gi"
    }

    http_scale_rule {
      name                = "visitas"
      concurrent_requests = "50"
    }
  }

  ingress {
    external_enabled = true
    target_port      = 80
    traffic_weight {
      latest_revision = true
      percentage      = 100
    }
  }
}

output "api" {
  value = "https://${azurerm_container_app.api.ingress[0].fqdn}"
}
```

```text terraform validate, os dois arquivos
Success! The configuration is valid.
```

Com `min_replicas = 0`, ele dorme quando ninguém usa. Cada réplica atende até 50 pedidos ao mesmo tempo, e então entra mais uma.

## Lado a lado

| | App Service | Container Apps |
| --- | --- | --- |
| Paga | O plano, por mês | Por segundo de uso |
| Desce a zero | Não | Sim |
| Recebe | Código ou contêiner | Contêiner |
| Troca sem parada | *Slots*, do plano Standard em diante | Revisões, em qualquer um |

## Ler um segredo sem senha

A identidade gerenciada é o crachá do serviço. Dê a ela um papel no cofre:

```hcl exemplo
resource "azurerm_role_assignment" "app_le_cofre" {
  scope                = azurerm_key_vault.loja.id
  role_definition_name = "Key Vault Secrets User"
  principal_id         = azurerm_linux_web_app.loja.identity[0].principal_id
}
```

> [!sim] Comece no Container Apps se já tem um Dockerfile
>
> A imagem serve depois em qualquer outro lugar.

> [!nao] `always_on = true` no plano grátis
>
> O F1 não aceita, e o `apply` falha. Ele existe a partir do Basic.

> [!atencao] O nome é global
>
> `app-loja-ipe` vira `app-loja-ipe.azurewebsites.net`: precisa ser único no mundo. O código foi só validado, sem assinatura real.
