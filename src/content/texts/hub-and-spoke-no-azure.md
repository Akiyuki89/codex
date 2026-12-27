> [!definicao]
>
> **Hub-and-spoke** (cubo e raios) é um desenho de rede com uma VNet **central**, que concentra o que é compartilhado, ligada às VNets de cada sistema.

> [!analogia] O aeroporto de conexão
>
> Em vez de voos diretos entre todas as cidades, as companhias usam um **aeroporto central**. Uma alfândega só, uma torre só. Para ir de Recife a Manaus, você passa por Brasília, e lá alguém confere a sua mala.

```animacao
aeroporto-central
```

## O que mora onde

```arvore
rede/
├── hub/ # assinatura de plataforma
│   ├── AzureFirewallSubnet
│   ├── GatewaySubnet # VPN ou ExpressRoute
│   ├── AzureBastionSubnet
│   └── snet-dns
├── spoke-loja-prod/
└── spoke-loja-dev/
```

## Por que não ligar todos com todos

| | Todos com todos | Hub-and-spoke |
| --- | --- | --- |
| 10 redes | **45** ligações | 9 ligações |
| Firewalls | Um em cada, ou nenhum | Um |
| Quem fala com quem? | Ninguém sabe ao certo | Está nas regras do hub |
| Rede nova | 10 ligações novas | 1 ligação |

## A receita com Terraform

As peças já apareceram: [peering](/conceitos/vnet-peering), [firewall](/conceitos/azure-firewall) e [rota](/conceitos/rotas-no-azure). O ganho está em repetir por spoke sem copiar:

```hcl spokes.tf
variable "spokes" {
  type = map(string)
  default = {
    loja-prod = "10.10.0.0/16"
    loja-dev  = "10.20.0.0/16"
  }
}

resource "azurerm_virtual_network" "spoke" {
  for_each = var.spokes

  name                = "vnet-${each.key}"
  resource_group_name = azurerm_resource_group.loja.name
  location            = azurerm_resource_group.loja.location
  address_space       = [each.value]
}

resource "azurerm_virtual_network_peering" "ida" {
  for_each = azurerm_virtual_network.spoke

  name                      = "hub-para-${each.key}"
  resource_group_name       = azurerm_resource_group.loja.name
  virtual_network_name      = azurerm_virtual_network.hub.name
  remote_virtual_network_id = each.value.id
  allow_forwarded_traffic   = true
}

resource "azurerm_virtual_network_peering" "volta" {
  for_each = azurerm_virtual_network.spoke

  name                      = "${each.key}-para-hub"
  resource_group_name       = azurerm_resource_group.loja.name
  virtual_network_name      = each.value.name
  remote_virtual_network_id = azurerm_virtual_network.hub.id
  allow_forwarded_traffic   = true
}
```

> [!atencao] Peering não é transitivo
>
> Dois spokes ligados ao mesmo hub **não se falam**. Para falarem, é preciso uma rota em cada spoke mandando a faixa do outro para o firewall, e uma regra permitindo. Muita gente descobre isso no dia da integração.

> [!sim] Quando começar
>
> Um sistema: **uma VNet**. Dois ou três, com exigência de inspeção ou de ligação com o escritório: **hub-and-spoke**. Dezenas de filiais e regiões: olhe o [Virtual WAN](/conceitos/azure-virtual-wan).
