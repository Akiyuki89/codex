> [!definicao]
>
> O **Azure App Service** hospeda sites e APIs. Você envia o código ou um contêiner, e ele cuida do servidor, do certificado, das correções e da troca de versão.

> [!analogia] Sala comercial pronta
>
> O **plano** é a sala: tamanho, aluguel e quantas pessoas cabem. Os **apps** são os negócios que funcionam nela. Pôr três na mesma sala é barato, até o dia em que um deles lota.

```animacao
sala-comercial
```

## Os níveis

| Nível | Para | O que muda |
| --- | --- | --- |
| **F1** (grátis) | Estudar | Cota diária, dorme sozinho |
| **B1** a **B3** | Testes, site pequeno | Domínio próprio. Sem slots nem escala automática |
| **S1** a **S3** | Legado | Slots e escala por regra |
| **P0v3** em diante, **v4** | **Produção** | Máquinas melhores, zonas, até 20 slots |

Na Brazil South (dez. 2026), o `B1` em Linux custa cerca de **US$ 15 por mês**, e o `P0v3`, cerca de **US$ 81**.

## Criar

```hcl app-service.tf
resource "azurerm_service_plan" "web" {
  name                   = "asp-loja-prod"
  resource_group_name    = azurerm_resource_group.loja.name
  location               = azurerm_resource_group.loja.location
  os_type                = "Linux"
  sku_name               = "P0v3"
  worker_count           = 3
  zone_balancing_enabled = true
}

resource "azurerm_linux_web_app" "loja" {
  name                      = "app-loja-prod" # vira app-loja-prod.azurewebsites.net
  resource_group_name       = azurerm_resource_group.loja.name
  location                  = azurerm_resource_group.loja.location
  service_plan_id           = azurerm_service_plan.web.id
  https_only                = true
  virtual_network_subnet_id = azurerm_subnet.integracao.id

  key_vault_reference_identity_id = azurerm_user_assigned_identity.app.id

  identity {
    type         = "UserAssigned"
    identity_ids = [azurerm_user_assigned_identity.app.id]
  }

  app_settings = {
    NODE_ENV     = "production"
    DATABASE_URL = "@Microsoft.KeyVault(SecretUri=https://kv-loja-prod.vault.azure.net/secrets/banco/)"
  }

  site_config {
    always_on                         = true
    health_check_path                 = "/saude"
    health_check_eviction_time_in_min = 5
    minimum_tls_version               = "1.2"
    ftps_state                        = "Disabled"

    application_stack {
      node_version = "24-lts"
    }
  }
}

resource "azurerm_subnet" "integracao" {
  name                 = "snet-appservice"
  resource_group_name  = azurerm_resource_group.loja.name
  virtual_network_name = azurerm_virtual_network.loja.name
  address_prefixes     = ["10.10.7.0/26"]

  delegation {
    name = "appservice"

    service_delegation {
      name    = "Microsoft.Web/serverFarms"
      actions = ["Microsoft.Network/virtualNetworks/subnets/action"]
    }
  }
}
```

A linha com `@Microsoft.KeyVault(...)` faz o App Service buscar o segredo no cofre. O código só lê `process.env.DATABASE_URL`.

## Enviar o código

```bash
npm ci && npm run build
zip -r app.zip dist node_modules package.json
az webapp deploy --resource-group rg-loja-prod --name app-loja-prod --src-path app.zip --type zip
```

## Os três primeiros tropeços

| Sintoma | Causa |
| --- | --- |
| *Application Error* logo após publicar | A aplicação não escuta na porta de `process.env.PORT` |
| Contêiner que nunca fica pronto | A porta do contêiner é outra: defina `WEBSITES_PORT` |
| Arquivo enviado sumiu | O disco não é lugar de dados: use o [Blob](/conceitos/azure-blob-storage) |

```bash
az webapp log tail --resource-group rg-loja-prod --name app-loja-prod
```

> [!atencao] Integração de rede é só de saída
>
> `virtual_network_subnet_id` faz o app **alcançar** o banco privado. Não esconde o app. Para fechar a **entrada**, use [private endpoint](/conceitos/private-endpoint) ou as restrições de acesso.
