> [!definicao]
>
> O **Azure Container Apps** roda os seus contêineres sem você cuidar de servidor nem de Kubernetes. Você diz a imagem, a porta e os limites de escala.

> [!analogia] Praça de alimentação
>
> Você não constrói o prédio nem cuida do estacionamento. Aluga um **box**, põe a sua cozinha, e o shopping resolve luz, limpeza e segurança. Sem cliente? O box **fecha a luz sozinho**.

```animacao
praca-de-alimentacao
```

## As peças

```arvore
cae-loja/ # environment: a rede e os logs em comum
├── ca-api # app, com endereço na internet
├── ca-estoque # app interno, só os vizinhos veem
└── caj-fechamento # job: roda às 2h e termina
```

## Criar

```hcl container-app.tf
resource "azurerm_container_app_environment" "loja" {
  name                       = "cae-loja"
  resource_group_name        = azurerm_resource_group.loja.name
  location                   = azurerm_resource_group.loja.location
  logs_destination           = "log-analytics"
  log_analytics_workspace_id = azurerm_log_analytics_workspace.loja.id
}

resource "azurerm_container_app" "api" {
  name                         = "ca-api"
  resource_group_name          = azurerm_resource_group.loja.name
  container_app_environment_id = azurerm_container_app_environment.loja.id
  revision_mode                = "Single"

  identity {
    type         = "UserAssigned"
    identity_ids = [azurerm_user_assigned_identity.app.id]
  }

  registry {
    server   = azurerm_container_registry.loja.login_server
    identity = azurerm_user_assigned_identity.app.id
  }

  # o segredo mora no Key Vault, e aqui só há o endereço dele
  secret {
    name                = "banco"
    key_vault_secret_id = "https://kv-loja-prod.vault.azure.net/secrets/banco"
    identity            = azurerm_user_assigned_identity.app.id
  }

  ingress {
    external_enabled = true
    target_port      = 3000

    traffic_weight {
      latest_revision = true
      percentage      = 100
    }
  }

  template {
    min_replicas = 1
    max_replicas = 10

    container {
      name   = "api"
      image  = "acrlojaprod.azurecr.io/loja/api:1.4.0"
      cpu    = 0.5
      memory = "1Gi"

      env {
        name        = "DATABASE_URL"
        secret_name = "banco"
      }

      readiness_probe {
        transport = "HTTP"
        port      = 3000
        path      = "/saude"
      }
    }

    http_scale_rule {
      name                = "http"
      concurrent_requests = "50"
    }
  }
}

output "endereco" {
  value = "https://${azurerm_container_app.api.ingress[0].fqdn}"
}
```

Processador e memória andam juntos, na proporção de 1 vCPU para 2 GiB, no plano Consumption.

## Vizinhos conversam pelo nome

Dentro do mesmo environment, a API chama `http://ca-estoque`. Não precisa de endereço completo nem de porta.

## Uma tarefa que termina

```hcl job.tf
resource "azurerm_container_app_job" "fechamento" {
  name                         = "caj-fechamento"
  resource_group_name          = azurerm_resource_group.loja.name
  location                     = azurerm_resource_group.loja.location
  container_app_environment_id = azurerm_container_app_environment.loja.id
  replica_timeout_in_seconds   = 1800
  replica_retry_limit          = 2

  schedule_trigger_config {
    cron_expression = "0 5 * * *" # em UTC: 2h no horário de Brasília
  }

  template {
    container {
      name   = "fechamento"
      image  = "acrlojaprod.azurecr.io/loja/fechamento:1.4.0"
      cpu    = 0.5
      memory = "1Gi"
    }
  }
}
```

> [!atencao] A rede é escolhida na criação
>
> Colocar o environment dentro da **sua** VNet é uma decisão de nascimento. Depois, só criando outro. Se há chance de precisar de [private endpoint](/conceitos/private-endpoint) ou firewall, informe `infrastructure_subnet_id` desde o começo.

> [!dominio]
>
> Por baixo, há Kubernetes, **KEDA** para a escala e **Envoy** para o tráfego. O **Dapr** é opcional: uma peça ao lado do app que cuida de chamadas, filas e estado com uma API igual em qualquer nuvem. Você **não** tem acesso ao `kubectl`. Precisa dele? Então o serviço é o [AKS](/conceitos/aks).
