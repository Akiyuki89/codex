> [!definicao]
>
> **Infraestrutura como código** é descrever em arquivos a rede, o banco e as permissões. O [Terraform](/conceitos/terraform-no-azure) lê os arquivos e cria o que falta. Assim, as decisões de segurança podem ser **lidas, revisadas e testadas** como qualquer programa.

> [!analogia] A chave debaixo do tapete
>
> Toda a rua sabe onde fica a chave da casa de dona Lurdes: embaixo do tapete. É prático, e serve para qualquer um. No prédio novo, o porteiro conhece os moradores pelo rosto. **Não há chave para esconder**, nem para copiar. Quem se muda deixa de entrar no mesmo dia.

```animacao
chave-debaixo-do-tapete-salas-azure
```

## A base

```hcl infra/base.tf
terraform {
  required_version = ">= 1.15"
  required_providers {
    azurerm = {
      source  = "hashicorp/azurerm"
      version = "~> 5.16"
    }
  }
}

variable "assinatura" {
  type = string
}

variable "empresa" {
  type        = string
  description = "O tenant do Entra ID: só crachás dele são aceitos"
}

variable "api" {
  type        = string
  description = "O client ID do nosso sistema no Entra ID: é o que vem em aud nos tokens v2.0"
  validation {
    condition     = can(regex("^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$", var.api))
    error_message = "Use o client ID (um UUID), e não o endereço api://."
  }
}

variable "regiao" {
  type    = string
  default = "brazilsouth"
}

variable "administradores" {
  type        = object({ nome = string, id = string })
  description = "Grupo do Entra ID que administra o banco"
}

variable "copias" {
  type        = number
  description = "Máximo de cópias da aplicação"
  default     = 100
}

variable "conexoes_por_copia" {
  type    = number
  default = 5
}

provider "azurerm" {
  subscription_id     = var.assinatura
  storage_use_azuread = true # também o Terraform entra sem chave
  features {}
}

resource "azurerm_resource_group" "reservas" {
  name     = "rg-reservas-prod"
  location = var.regiao
}

locals {
  conexoes_do_pgbouncer = 5000
  # o máximo vale para cada grupo, http e durable. Por fora: quatro sempre acordadas e o vigia
  conexoes_no_pior_caso = (var.copias * 2 + 4 + 1) * var.conexoes_por_copia
  comum = {
    resource_group_name = azurerm_resource_group.reservas.name
    location            = azurerm_resource_group.reservas.location
  }
}
```

A variável `api` tem uma `validation` por causa da pegadinha do artigo do crachá. Quem passar o endereço `api://…` recebe a explicação **antes** de criar qualquer coisa.

## A rede e o banco

```hcl infra/dados.tf
# ---- rede: o banco só existe do lado de dentro
resource "azurerm_virtual_network" "reservas" {
  name                = "vnet-reservas"
  resource_group_name = local.comum.resource_group_name
  location            = local.comum.location
  address_space       = ["10.20.0.0/16"]
}

resource "azurerm_subnet" "de" {
  for_each = {
    aplicacao = { faixa = "10.20.1.0/24", servico = "Microsoft.App/environments" }
    banco     = { faixa = "10.20.2.0/24", servico = "Microsoft.DBforPostgreSQL/flexibleServers" }
  }
  name                 = "snet-${each.key}"
  resource_group_name  = local.comum.resource_group_name
  virtual_network_name = azurerm_virtual_network.reservas.name
  address_prefixes     = [each.value.faixa]
  delegation {
    name = each.key
    service_delegation {
      name    = each.value.servico
      actions = ["Microsoft.Network/virtualNetworks/subnets/join/action"]
    }
  }
}

resource "azurerm_private_dns_zone" "banco" {
  name                = "reservas.private.postgres.database.azure.com"
  resource_group_name = local.comum.resource_group_name
}

resource "azurerm_private_dns_zone_virtual_network_link" "banco" {
  name                = "banco"
  private_dns_zone_id = azurerm_private_dns_zone.banco.id
  virtual_network_id  = azurerm_virtual_network.reservas.id
}

# ---- banco: sem senha, sem endereço público, com reserva em outra zona
resource "azurerm_postgresql_flexible_server" "reservas" {
  name                          = "psql-reservas-prod"
  resource_group_name           = local.comum.resource_group_name
  location                      = local.comum.location
  version                       = "18"
  sku_name                      = "GP_Standard_D2ds_v5"
  storage_mb                    = 65536
  backup_retention_days         = 14
  delegated_subnet_id           = azurerm_subnet.de["banco"].id
  private_dns_zone_id           = azurerm_private_dns_zone.banco.id
  public_network_access_enabled = false
  authentication {
    active_directory_auth_enabled = true
    password_auth_enabled         = false
    tenant_id                     = var.empresa
  }
  high_availability { mode = "ZoneRedundant" }
  depends_on = [azurerm_private_dns_zone_virtual_network_link.banco]
  lifecycle {
    prevent_destroy = true
    ignore_changes  = [zone, high_availability[0].standby_availability_zone] # trocam em uma queda
  }
}

resource "azurerm_postgresql_flexible_server_active_directory_administrator" "grupo" {
  server_name         = azurerm_postgresql_flexible_server.reservas.name
  resource_group_name = local.comum.resource_group_name
  tenant_id           = var.empresa
  object_id           = var.administradores.id
  principal_name      = var.administradores.nome
  principal_type      = "Group"
}

resource "azurerm_postgresql_flexible_server_database" "reservas" {
  name      = "reservas"
  server_id = azurerm_postgresql_flexible_server.reservas.id
}

resource "azurerm_postgresql_flexible_server_configuration" "ajuste" {
  for_each = {
    "azure.extensions"                  = "BTREE_GIST" # sem isto, o create extension é recusado
    "pgbouncer.enabled"                 = "true"
    "pgbouncer.default_pool_size"       = "50"
    "pgbouncer.max_client_conn"         = tostring(local.conexoes_do_pgbouncer)
    "pgbouncer.max_prepared_statements" = "100" # as consultas com nome dependem disto
  }
  name      = each.key
  server_id = azurerm_postgresql_flexible_server.reservas.id
  value     = each.value
}
```

- **`password_auth_enabled = false`**: o banco não aceita senha nenhuma. Só crachás do Entra ID.
- **`ZoneRedundant`**: um segundo servidor, em outro prédio do Azure, recebe tudo o que o primeiro grava. Se um cair, o outro assume.
- **`prevent_destroy`**: o Terraform se recusa a apagar o banco.
- **`BTREE_GIST`**: sem liberar a extensão, a regra `sem_briga` não pode ser criada.

## A conta das conexões

Este é o ponto em que projetos sem servidor mais quebram. O Azure liga cópias da aplicação conforme o movimento. O banco escolhido, de dois processadores, aceita **844 conexões** de usuários, segundo a documentação.

```ramos
205 cópias, no pior caso, com 5 conexões cada: 1.025
Direto no banco -> O limite é 844. As últimas cópias não entram
Pelo PgBouncer -> Aceita 5.000, e usa 50 conexões reais com o banco
```

De onde saem as 205? O máximo de cem cópias vale para **cada grupo** de funções: cem para as chamadas HTTP e cem para o Durable. As quatro sempre acordadas ficam fora desse limite, e o vigia usa mais uma.

O [PgBouncer](/conceitos/pgbouncer) é uma recepção na frente do banco. Muitas cópias falam com ele, e poucas conexões reais fazem o trabalho. No Azure, ele já vem no servidor, na porta 6432.

Há uma pegadinha. O nosso código usa consultas com nome, que o banco prepara uma vez. O PgBouncer só sabe lidar com elas quando `max_prepared_statements` é **maior que zero**, e o padrão do Azure é zero. No laboratório, falamos direto com o banco: a parte do PgBouncer segue a documentação e **não foi testada**.

## A aplicação

```hcl infra/aplicacao.tf
resource "azurerm_user_assigned_identity" "app" {
  name                = "id-reservas"
  resource_group_name = local.comum.resource_group_name
  location            = local.comum.location
}

# ---- onde o Durable Functions anota cada passo
resource "azurerm_storage_account" "anotacoes" {
  name                            = "streservasprod"
  resource_group_name             = local.comum.resource_group_name
  location                        = local.comum.location
  account_tier                    = "Standard"
  account_replication_type        = "ZRS"
  shared_access_key_enabled       = false # sem chave para vazar
  allow_nested_items_to_be_public = false
}

resource "azurerm_storage_container" "pacotes" {
  name               = "pacotes"
  storage_account_id = azurerm_storage_account.anotacoes.id
}

resource "azurerm_role_assignment" "anotacoes" {
  for_each             = toset(["Storage Blob Data Owner", "Storage Queue Data Contributor", "Storage Table Data Contributor"])
  scope                = azurerm_storage_account.anotacoes.id
  role_definition_name = each.key
  principal_id         = azurerm_user_assigned_identity.app.principal_id
}

# ---- registros
resource "azurerm_log_analytics_workspace" "registros" {
  name                = "log-reservas"
  resource_group_name = local.comum.resource_group_name
  location            = local.comum.location
  retention_in_days   = 30
}

resource "azurerm_application_insights" "reservas" {
  name                = "appi-reservas"
  resource_group_name = local.comum.resource_group_name
  location            = local.comum.location
  workspace_id        = azurerm_log_analytics_workspace.registros.id
  application_type    = "Node.JS"
}

# ---- a aplicação
resource "azurerm_service_plan" "flex" {
  name                   = "plan-reservas"
  resource_group_name    = local.comum.resource_group_name
  location               = local.comum.location
  os_type                = "Linux"
  sku_name               = "FC1"
  zone_balancing_enabled = true
}

resource "azurerm_function_app_flex_consumption" "reservas" {
  name                      = "func-reservas-prod"
  resource_group_name       = local.comum.resource_group_name
  location                  = local.comum.location
  service_plan_id           = azurerm_service_plan.flex.id
  runtime_name              = "node"
  runtime_version           = "26"
  instance_memory_in_mb     = 2048
  maximum_instance_count    = var.copias
  https_only                = true
  virtual_network_subnet_id = azurerm_subnet.de["aplicacao"].id

  storage_container_type            = "blobContainer"
  storage_container_endpoint        = "${azurerm_storage_account.anotacoes.primary_blob_endpoint}${azurerm_storage_container.pacotes.name}"
  storage_authentication_type       = "UserAssignedIdentity"
  storage_user_assigned_identity_id = azurerm_user_assigned_identity.app.id

  identity {
    type         = "UserAssigned"
    identity_ids = [azurerm_user_assigned_identity.app.id]
  }

  # com zonas ligadas, o mínimo de cópias acordadas por grupo é dois
  dynamic "always_ready" {
    for_each = toset(["http", "durable"])
    content {
      name           = always_ready.key
      instance_count = 2
    }
  }

  site_config {
    application_insights_connection_string = azurerm_application_insights.reservas.connection_string
    minimum_tls_version                    = "1.2"
  }

  app_settings = {
    AzureWebJobsStorage__accountName = azurerm_storage_account.anotacoes.name
    AzureWebJobsStorage__credential  = "managedidentity"
    AzureWebJobsStorage__clientId    = azurerm_user_assigned_identity.app.client_id
    AZURE_CLIENT_ID                  = azurerm_user_assigned_identity.app.client_id
    BANCO_HOST                       = azurerm_postgresql_flexible_server.reservas.fqdn
    BANCO_USUARIO                    = azurerm_user_assigned_identity.app.name
    BANCO_CONEXOES                   = tostring(var.conexoes_por_copia)
    ENTRA_EMISSOR                    = "https://login.microsoftonline.com/${var.empresa}/v2.0"
    ENTRA_CHAVES                     = "https://login.microsoftonline.com/${var.empresa}/discovery/v2.0/keys"
    ENTRA_API                        = var.api
    ENTRA_EMPRESA                    = var.empresa
  }

  depends_on = [azurerm_role_assignment.anotacoes]
  lifecycle {
    precondition {
      condition     = local.conexoes_no_pior_caso <= local.conexoes_do_pgbouncer
      error_message = "Cópias demais para as conexões que o PgBouncer aceita."
    }
  }
}
```

Procure uma senha neste arquivo. Não há. A aplicação tem uma identidade, e as três permissões do armazenamento são dadas a ela. `shared_access_key_enabled = false` desliga até a chave que o próprio Azure criaria.

A `precondition` no fim da aplicação faz a conta das conexões a cada mudança. Quem aumentar as cópias sem pensar no banco recebe um **não**, com o motivo.

O arquivo passou no `terraform validate`, com o Terraform 1.17.3 e o provedor `azurerm` 5.16.0. Os testes dele estão no próximo artigo.

## Quanto custa ficar ligado

É uma **conta**, e não uma fatura. Usamos a lista pública de preços do Azure para o sul do Brasil, aberta em 28 de dezembro de 2026, com 730 horas por mês:

| Item | Conta | US$ por mês |
| --- | --- | --- |
| Banco, dois servidores | 2 × 0,24 por hora | 350,40 |
| Disco do banco, dois de 64 GB | 128 × 0,2185 | 27,97 |
| Quatro cópias sempre acordadas | 8 GB × 2.628.000 s × 0,000005 | 105,12 |
| **Fixo** | | **483,49** |

Contamos o servidor reserva pelo preço do principal. O uso, os registros, as cópias de segurança e os impostos vêm por cima. Em um ambiente de testes, sem servidor reserva e sem cópias acordadas, o fixo cai para perto de US$ 189.

> [!nao] Teste simulado não é ensaio geral.
>
> O provedor de mentira não sabe se a sua assinatura tem cota, se a região oferece a zona nem se o nome já foi usado por outra pessoa. **Nós não criamos esta infraestrutura no Azure.** Faça o primeiro `apply` em uma assinatura vazia, com orçamento e alerta, e espere alguns ajustes.

> [!atencao] Onde o Durable guarda o diário
>
> Usamos o armazenamento comum do Azure, porque ele tem um emulador que roda em qualquer computador. A Microsoft recomenda hoje o **Durable Task Scheduler**, um serviço próprio para isso. Escolha antes de ir ao ar: a documentação diz que ainda não há como levar os diários de um para o outro.
