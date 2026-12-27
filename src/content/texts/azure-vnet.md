> [!definicao]
>
> Uma **Virtual Network** (VNet) é a sua rede privada no Azure. Dentro dela, você cria **sub-redes** e coloca os recursos, com endereços IP que você escolhe.

> [!analogia] Condomínio fechado
>
> A **VNet** é o condomínio murado. As **sub-redes** são as ruas: uma das casas, outra do comércio, outra da administração. Quem está dentro se visita à vontade. Quem está fora precisa passar pela portaria.

```animacao
ruas-do-condominio
```

## Entendendo o /16 e o /24

O número depois da barra diz **quantos endereços** existem. Quanto **maior** o número, **menor** a rede:

| Faixa | Endereços | Livres no Azure | Uso típico |
| --- | --- | --- | --- |
| `/16` | 65.536 | — | A VNet inteira |
| `/24` | 256 | 251 | Uma sub-rede comum |
| `/26` | 64 | 59 | Bastion e Firewall exigem pelo menos isto |
| `/29` | 8 | **3** | A menor permitida |

O Azure **reserva 5 endereços** em cada sub-rede: os quatro primeiros e o último.

## Desenhar a rede da loja

| Sub-rede | Faixa | Mora ali |
| --- | --- | --- |
| `snet-app` | `10.10.0.0/23` | Container Apps ou nós do AKS |
| `snet-dados` | `10.10.2.0/24` | PostgreSQL |
| `snet-endpoints` | `10.10.3.0/24` | Private endpoints |
| `AzureBastionSubnet` | `10.10.4.0/26` | Bastion (nome obrigatório) |

```hcl rede.tf
resource "azurerm_virtual_network" "loja" {
  name                = "vnet-loja-prod"
  resource_group_name = azurerm_resource_group.loja.name
  location            = azurerm_resource_group.loja.location
  address_space       = ["10.10.0.0/16"]
}

resource "azurerm_subnet" "app" {
  name                            = "snet-app"
  resource_group_name             = azurerm_resource_group.loja.name
  virtual_network_name            = azurerm_virtual_network.loja.name
  address_prefixes                = ["10.10.0.0/23"]
  default_outbound_access_enabled = false # sem saída escondida para a internet
}

resource "azurerm_subnet" "endpoints" {
  name                            = "snet-endpoints"
  resource_group_name             = azurerm_resource_group.loja.name
  virtual_network_name            = azurerm_virtual_network.loja.name
  address_prefixes                = ["10.10.3.0/24"]
  default_outbound_access_enabled = false
}

# sub-rede emprestada ao serviço de PostgreSQL
resource "azurerm_subnet" "dados" {
  name                 = "snet-dados"
  resource_group_name  = azurerm_resource_group.loja.name
  virtual_network_name = azurerm_virtual_network.loja.name
  address_prefixes     = ["10.10.2.0/24"]

  delegation {
    name = "postgres"
    service_delegation {
      name    = "Microsoft.DBforPostgreSQL/flexibleServers"
      actions = ["Microsoft.Network/virtualNetworks/subnets/join/action"]
    }
  }
}
```

A mesma VNet pela CLI:

```bash
az network vnet create --name vnet-loja-prod --resource-group rg-loja-prod \
  --address-prefixes 10.10.0.0/16 --subnet-name snet-app --subnet-prefixes 10.10.0.0/23
```

> [!atencao] Não misture dois jeitos
>
> O Terraform permite declarar sub-redes **dentro** do `azurerm_virtual_network` ou como `azurerm_subnet` separados. Use **um só**. Com os dois, um apaga o que o outro criou, a cada `apply`.

## Peças que você vai encontrar

- **NIC** (placa de rede): é ela que tem o IP, não a VM. Dá para soltar e prender em outra máquina.
- **IP privado:** vem da sub-rede. Pode ser dinâmico ou fixo.
- **IP público:** recurso separado, cobrado por hora mesmo sem uso.
- **Delegação:** a sub-rede é emprestada a um serviço, e só ele mora ali.
- **IPv6:** a VNet pode ter as duas versões ao mesmo tempo. A sub-rede IPv6 é sempre `/64`.

> [!sim] Escolha faixas que não se repetem
>
> Hoje são duas VNets que não se falam. Daqui a um ano, alguém pede para ligá-las, e **as duas são `10.0.0.0/16`**. Não há conserto simples. Mantenha uma planilha, ou o **IPAM** do Azure Virtual Network Manager, com quem usa cada faixa.

> [!nao] Sub-rede pequena para economizar
>
> IP privado é de graça. Uma sub-rede `/28` lotada impede o cluster de crescer, e **não dá para aumentar** uma faixa com recursos dentro em todos os casos. Sobra é barata.
