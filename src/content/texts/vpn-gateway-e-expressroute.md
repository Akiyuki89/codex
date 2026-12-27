> [!definicao]
>
> O **VPN Gateway** liga a sua rede ao Azure por um **túnel cifrado na internet**. O **ExpressRoute** faz a mesma ligação por um **circuito privado**, que não passa pela internet.

> [!analogia] Carro blindado ou estrada particular
>
> A **VPN** é um carro blindado na rodovia comum: ninguém vê o que leva, mas ele pega **trânsito**. O **ExpressRoute** é uma **estrada só sua**: sem trânsito, previsível, e você paga pelo asfalto.

```animacao
blindado-e-estrada
```

## Comparar

| | VPN Gateway | ExpressRoute |
| --- | --- | --- |
| Caminho | Internet, cifrado | Circuito de um provedor |
| Banda | De 650 Mbps a 10 Gbps | De 50 Mbps a 10 Gbps; mais com o Direct |
| Latência | Varia | Estável |
| Fica pronto | No mesmo dia | Em semanas |
| Cifrado por padrão | **Sim** | **Não**. Some MACsec ou IPsec se precisar |
| Bom para | Começar, filiais, reserva | Muito dado e exigência de estabilidade |

Muita empresa usa **os dois**: ExpressRoute no dia a dia e VPN de reserva.

## Três formas de VPN

- **Site-to-Site:** o escritório inteiro ligado ao Azure.
- **Point-to-Site:** um notebook ligado ao Azure, com login do Entra ID.
- **VNet-to-VNet:** duas redes do Azure. Quase sempre o [peering](/conceitos/vnet-peering) é melhor.

## Criar uma Site-to-Site

O gateway exige uma sub-rede chamada `GatewaySubnet`, e leva **dezenas de minutos** para nascer.

```hcl vpn.tf
resource "azurerm_subnet" "gateway" {
  name                 = "GatewaySubnet"
  resource_group_name  = azurerm_resource_group.loja.name
  virtual_network_name = azurerm_virtual_network.hub.name
  address_prefixes     = ["10.0.2.0/27"]
}

resource "azurerm_public_ip" "vpn" {
  name                = "pip-vpn"
  resource_group_name = azurerm_resource_group.loja.name
  location            = azurerm_resource_group.loja.location
  allocation_method   = "Static"
  sku                 = "Standard"
  zones               = ["1", "2", "3"]
}

resource "azurerm_virtual_network_gateway" "vpn" {
  name                = "vgw-hub"
  resource_group_name = azurerm_resource_group.loja.name
  location            = azurerm_resource_group.loja.location
  type                = "Vpn"
  sku                 = "VpnGw1AZ"

  ip_configuration {
    name                 = "principal"
    subnet_id            = azurerm_subnet.gateway.id
    public_ip_address_id = azurerm_public_ip.vpn.id
  }
}

# o lado do escritório
resource "azurerm_local_network_gateway" "escritorio" {
  name                = "lgw-escritorio"
  resource_group_name = azurerm_resource_group.loja.name
  location            = azurerm_resource_group.loja.location
  gateway_address     = "203.0.113.10"
  address_space       = ["192.168.0.0/16"]
}

resource "azurerm_virtual_network_gateway_connection" "escritorio" {
  name                       = "cn-escritorio"
  resource_group_name        = azurerm_resource_group.loja.name
  location                   = azurerm_resource_group.loja.location
  type                       = "IPsec"
  virtual_network_gateway_id = azurerm_virtual_network_gateway.vpn.id
  local_network_gateway_id   = azurerm_local_network_gateway.escritorio.id
  shared_key                 = var.vpn_chave
}

variable "vpn_chave" {
  type      = string
  sensitive = true
}
```

## BGP: as rotas que se atualizam

Sem **BGP**, cada rede nova do escritório precisa ser digitada no Azure. Com ele, os dois lados **contam um ao outro** quais redes têm, e mudam o caminho sozinhos se um túnel cair. O ExpressRoute usa BGP sempre.

## E os nomes?

Ligar as redes não liga o DNS. Para o escritório resolver um [private endpoint](/conceitos/private-endpoint), use o **Azure DNS Private Resolver**: um endereço dentro da VNet que responde a perguntas vindas de fora e encaminha as do Azure para o DNS da empresa.

> [!atencao] Use os modelos com AZ
>
> Os modelos `VpnGw1` a `VpnGw5`, sem `AZ` no nome, estão marcados para migração e **não devem** ser usados em gateways novos. Escolha `VpnGw1AZ` ou maior.

> [!nao] Um túnel só
>
> Um gateway faz manutenção e o túnel cai por um instante. Se a loja física depende disso para vender, configure **dois túneis** (ativo-ativo) e teste desligando um.
