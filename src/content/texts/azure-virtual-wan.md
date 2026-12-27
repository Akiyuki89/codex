> [!definicao]
>
> O **Azure Virtual WAN** é um serviço de rede em que a Microsoft **cria e opera os hubs** e o roteamento entre eles. Você só conecta VNets, filiais e pessoas.

> [!analogia] Construir o aeroporto ou alugar um
>
> No [hub-and-spoke](/conceitos/hub-and-spoke-no-azure), você constrói o aeroporto central. No **Virtual WAN**, a Microsoft já tem **aeroportos prontos em cada região, com voos entre eles**. Você só pede um portão.

## Qual escolher

| | Hub-and-spoke próprio | Virtual WAN |
| --- | --- | --- |
| Quem monta as rotas | Você | A Microsoft |
| Spoke fala com spoke | Você configura | Já funciona, no tipo Standard |
| Ligar hubs de regiões diferentes | Você monta | Já vem |
| Colocar uma VM no hub | Pode | **Não pode** |
| Bom para | Poucas redes, controle fino | Muitas filiais, regiões e pessoas remotas |

O tipo **Basic** só faz VPN entre locais. O **Standard** faz tudo. Dá para subir de Basic para Standard, mas não voltar.

## Criar

```hcl vwan.tf
resource "azurerm_virtual_wan" "loja" {
  name                = "vwan-loja"
  resource_group_name = azurerm_resource_group.loja.name
  location            = azurerm_resource_group.loja.location
  type                = "Standard"
}

resource "azurerm_virtual_hub" "brasil" {
  name                = "vhub-brazilsouth"
  resource_group_name = azurerm_resource_group.loja.name
  location            = "brazilsouth"
  virtual_wan_id      = azurerm_virtual_wan.loja.id
  address_prefix      = "10.100.0.0/23"
}

resource "azurerm_virtual_hub_connection" "loja" {
  name                      = "loja-prod"
  virtual_hub_id            = azurerm_virtual_hub.brasil.id
  remote_virtual_network_id = azurerm_virtual_network.loja.id
}
```

Com o Azure Firewall dentro do hub, ele passa a se chamar **secured virtual hub**.

> [!atencao] Faça a conta antes
>
> O hub cobra por **hora**, por **conexão** e por **GB** processado. Para duas VNets e um escritório, sai mais caro e mais complicado que um peering e uma VPN.
