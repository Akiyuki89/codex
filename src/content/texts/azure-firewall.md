> [!definicao]
>
> O **Azure Firewall** é um firewall gerenciado, colocado em um ponto central da rede. Ele filtra por IP, porta e também por **nome de domínio**, e registra tudo.

> [!analogia] A alfândega
>
> O [NSG](/conceitos/network-security-groups) é o porteiro da rua: confere a placa do carro. O **Azure Firewall** é a **alfândega**: um lugar só, por onde tudo passa, que lê o destino da carga e guarda o registro.

```animacao
alfandega
```

## Qual modelo

| | Basic | Standard | Premium |
| --- | --- | --- | --- |
| Vazão | Até 250 Mbps | Até 30 Gbps | Até 100 Gbps |
| Filtra por domínio | Sim | Sim | Sim |
| Bloqueia endereços maliciosos | Só alerta | Sim | Sim |
| Abre o TLS e detecta intrusão | Não | Não | **Sim** |
| Hora ligado (dez. 2026) | US$ 0,395 | US$ 1,25 | US$ 1,75 |

Além da hora, há o preço por GB processado. O Standard fica perto de **900 dólares por mês** só por existir. Por isso ele costuma ser **um**, compartilhado, no centro de um desenho [hub-and-spoke](/conceitos/hub-and-spoke-no-azure).

## Criar

O firewall exige uma sub-rede com o nome exato `AzureFirewallSubnet`, de `/26` ou maior.

```hcl firewall.tf
resource "azurerm_virtual_network" "hub" {
  name                = "vnet-hub"
  resource_group_name = azurerm_resource_group.loja.name
  location            = azurerm_resource_group.loja.location
  address_space       = ["10.0.0.0/22"]
}

resource "azurerm_subnet" "firewall" {
  name                 = "AzureFirewallSubnet"
  resource_group_name  = azurerm_resource_group.loja.name
  virtual_network_name = azurerm_virtual_network.hub.name
  address_prefixes     = ["10.0.1.0/26"]
}

resource "azurerm_public_ip" "firewall" {
  name                = "pip-firewall"
  resource_group_name = azurerm_resource_group.loja.name
  location            = azurerm_resource_group.loja.location
  allocation_method   = "Static"
  sku                 = "Standard"
  zones               = ["1", "2", "3"]
}

resource "azurerm_firewall_policy" "hub" {
  name                     = "afwp-hub"
  resource_group_name      = azurerm_resource_group.loja.name
  location                 = azurerm_resource_group.loja.location
  sku                      = "Standard"
  threat_intelligence_mode = "Deny"
}

resource "azurerm_firewall" "hub" {
  name                = "afw-hub"
  resource_group_name = azurerm_resource_group.loja.name
  location            = azurerm_resource_group.loja.location
  sku_name            = "AZFW_VNet"
  sku_tier            = "Standard"
  firewall_policy_id  = azurerm_firewall_policy.hub.id
  zones               = ["1", "2", "3"]

  ip_configuration {
    name                 = "principal"
    subnet_id            = azurerm_subnet.firewall.id
    public_ip_address_id = azurerm_public_ip.firewall.id
  }
}
```

E a regra: a aplicação só fala com o GitHub e com o gateway de pagamento.

```hcl regras.tf
resource "azurerm_firewall_policy_rule_collection_group" "loja" {
  name               = "loja"
  firewall_policy_id = azurerm_firewall_policy.hub.id
  priority           = 500

  application_rule_collection {
    name     = "saida-permitida"
    priority = 500
    action   = "Allow"

    rule {
      name              = "parceiros"
      source_addresses  = ["10.10.0.0/16"]
      destination_fqdns = ["api.pagamentos.example", "github.com", "*.github.com"]

      protocols {
        type = "Https"
        port = 443
      }
    }
  }
}
```

O que não estiver permitido é **negado**.

> [!atencao] Criar o firewall não muda nada
>
> Ele só vê o tráfego que chega até ele. Falta a [rota](/conceitos/rotas-no-azure) `0.0.0.0/0` apontando para o IP privado do firewall. Sem ela, você paga 900 dólares por uma alfândega em uma estrada vazia.

> [!sim] Precisa mesmo?
>
> Para um sistema só, NSG, [NAT Gateway](/conceitos/nat-gateway-no-azure) e [private endpoints](/conceitos/private-endpoint) resolvem muito por muito menos. O firewall se paga quando há **vários** sistemas ou uma exigência de controlar a saída por domínio.
