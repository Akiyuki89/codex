> [!definicao]
>
> O **Application Gateway** é um balanceador **HTTP** regional. Ele lê a requisição, escolhe o destino pelo **domínio ou caminho**, cuida do certificado e pode ter um [WAF](/conceitos/waf-no-azure).

> [!analogia] Recepção do hospital
>
> O [Load Balancer](/conceitos/azure-load-balancer) aponta para o próximo guichê livre. O **Application Gateway** pergunta: *"é exame, consulta ou emergência?"* e manda para o **setor certo**.

```animacao
recepcao-do-hospital
```

## O caminho da requisição

```fluxo
Listener: loja.example na porta 443
Regra: o caminho é /api?
Backend settings: porta e tempo limite
Backend pool: as máquinas da API
```

## Criar

```hcl gateway.tf
resource "azurerm_subnet" "gateway_app" {
  name                 = "snet-appgw"
  resource_group_name  = azurerm_resource_group.loja.name
  virtual_network_name = azurerm_virtual_network.loja.name
  address_prefixes     = ["10.10.5.0/24"]
}

resource "azurerm_public_ip" "appgw" {
  name                = "pip-appgw"
  resource_group_name = azurerm_resource_group.loja.name
  location            = azurerm_resource_group.loja.location
  allocation_method   = "Static"
  sku                 = "Standard"
  zones               = ["1", "2", "3"]
}

resource "azurerm_application_gateway" "loja" {
  name                = "agw-loja"
  resource_group_name = azurerm_resource_group.loja.name
  location            = azurerm_resource_group.loja.location
  firewall_policy_id  = azurerm_web_application_firewall_policy.loja.id
  zones               = ["1", "2", "3"]

  sku {
    name = "WAF_v2"
    tier = "WAF_v2"
  }

  autoscale_configuration {
    min_capacity = 1
    max_capacity = 10
  }

  # lê o certificado do Key Vault, sem guardar cópia
  identity {
    type         = "UserAssigned"
    identity_ids = [azurerm_user_assigned_identity.app.id]
  }

  ssl_certificate {
    name                = "loja"
    key_vault_secret_id = azurerm_key_vault_certificate.loja.versionless_secret_id
  }

  gateway_ip_configuration {
    name      = "rede"
    subnet_id = azurerm_subnet.gateway_app.id
  }

  frontend_ip_configuration {
    name                 = "publico"
    public_ip_address_id = azurerm_public_ip.appgw.id
  }

  frontend_port {
    name = "https"
    port = 443
  }

  http_listener {
    name                           = "loja"
    frontend_ip_configuration_name = "publico"
    frontend_port_name             = "https"
    protocol                       = "Https"
    ssl_certificate_name           = "loja"
  }

  backend_address_pool {
    name         = "web"
    ip_addresses = ["10.10.0.10", "10.10.0.11"]
  }

  probe {
    name                = "saude"
    protocol            = "Http"
    path                = "/saude"
    host                = "loja.example"
    interval            = 15
    timeout             = 5
    unhealthy_threshold = 3
  }

  backend_http_settings {
    name                  = "http-8080"
    port                  = 8080
    protocol              = "Http"
    cookie_based_affinity = "Disabled"
    request_timeout       = 30
    probe_name            = "saude"
  }

  request_routing_rule {
    name                       = "principal"
    rule_type                  = "Basic"
    priority                   = 100
    http_listener_name         = "loja"
    backend_address_pool_name  = "web"
    backend_http_settings_name = "http-8080"
  }
}
```

O certificado vem do [Key Vault](/conceitos/azure-key-vault) sem a versão no endereço (`versionless_secret_id`). Quando ele é renovado, o gateway pega o novo sozinho.

> [!atencao] A versão 1 acabou
>
> O **Application Gateway v1** foi desligado em **28 de abril de 2026**. Se um exemplo usa `Standard_Small` ou `WAF_Medium`, ele é antigo.

## 502 Bad Gateway

É o erro mais comum dele, e quer dizer: *"nenhuma máquina saudável"*. Confira em ordem:

1. A sonda usa o **host** e o **caminho** certos?
2. O NSG do backend permite a sub-rede do gateway?
3. O backend responde antes do `request_timeout`?

```bash
az network application-gateway show-backend-health --name agw-loja --resource-group rg-loja-prod \
  --query "backendAddressPools[].backendHttpSettingsCollection[].servers[].{ip:address, saude:health, motivo:healthProbeLog}" --output table
```

> [!dominio]
>
> No **AKS**, prefira o **Application Gateway for Containers**: é outro produto, feito para Kubernetes, com Gateway API e atualização quase instantânea das rotas. O controlador antigo (AGIC) reconfigura o gateway inteiro a cada mudança.
