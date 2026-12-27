> [!definicao]
>
> O **Azure Container Instances** roda **um** contêiner (ou um pequeno grupo) sob demanda e cobra por segundo. É o `docker run` da nuvem.

> [!analogia] Táxi
>
> Você não aluga o carro nem contrata o motorista. Entra, vai a **um lugar** e desce. Para ir todo dia, há jeitos melhores.

```bash
az container create --resource-group rg-loja-prod --name ci-teste \
  --image mcr.microsoft.com/azuredocs/aci-helloworld --os-type Linux \
  --cpu 1 --memory 1 --ports 80 --ip-address Public
az container logs --resource-group rg-loja-prod --name ci-teste
az container delete --resource-group rg-loja-prod --name ci-teste --yes
```

## Uma migração de banco

```hcl migracao.tf
resource "azurerm_container_group" "migracao" {
  name                = "ci-migracao"
  resource_group_name = azurerm_resource_group.loja.name
  location            = azurerm_resource_group.loja.location
  os_type             = "Linux"
  restart_policy      = "Never" # roda uma vez e para
  ip_address_type     = "Private"
  subnet_ids          = [azurerm_subnet.aci.id]

  container {
    name   = "migracao"
    image  = "acrlojaprod.azurecr.io/loja/migracao:1.4.0"
    cpu    = 1
    memory = 1.5

    ports {
      port     = 80
      protocol = "TCP"
    }

    secure_environment_variables = {
      DATABASE_URL = var.banco_url
    }
  }

  identity {
    type         = "UserAssigned"
    identity_ids = [azurerm_user_assigned_identity.app.id]
  }

  image_registry_credential {
    server                    = azurerm_container_registry.loja.login_server
    user_assigned_identity_id = azurerm_user_assigned_identity.app.id
  }
}

resource "azurerm_subnet" "aci" {
  name                 = "snet-aci"
  resource_group_name  = azurerm_resource_group.loja.name
  virtual_network_name = azurerm_virtual_network.loja.name
  address_prefixes     = ["10.10.6.0/27"]

  delegation {
    name = "aci"

    service_delegation {
      name    = "Microsoft.ContainerInstance/containerGroups"
      actions = ["Microsoft.Network/virtualNetworks/subnets/action"]
    }
  }
}

variable "banco_url" {
  type      = string
  sensitive = true
}
```

> [!atencao] Dentro da VNet, precisa de NAT Gateway
>
> Para sair à internet a partir de uma sub-rede, o único caminho aceito é um [NAT Gateway](/conceitos/nat-gateway-no-azure). E o IP do grupo **pode mudar** quando ele reinicia: não o anote em lugar nenhum.

| Precisa de | Vá para |
| --- | --- |
| Endereço estável, escala, versões | [Container Apps](/conceitos/azure-container-apps) |
| Tarefa por agenda ou por fila | Container Apps **Jobs** |
| Rodar **uma vez**, agora | ACI |
