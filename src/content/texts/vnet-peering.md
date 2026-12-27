> [!definicao]
>
> O **VNet peering** liga duas redes virtuais para que os recursos conversem por IP privado, como se estivessem na mesma rede, sem passar pela internet.

> [!analogia] Portão entre dois condomínios
>
> Dois condomínios vizinhos abrem um **portão no muro**. Os moradores se visitam sem ir à rua. Mas se o condomínio B tem outro portão com o C, isso **não** dá direito a quem é do A de atravessar o B para chegar ao C.

```animacao
portao-no-muro
```

## Criar os dois lados

```hcl peering.tf
resource "azurerm_virtual_network_peering" "hub_loja" {
  name                      = "hub-para-loja"
  resource_group_name       = azurerm_resource_group.loja.name
  virtual_network_name      = azurerm_virtual_network.hub.name
  remote_virtual_network_id = azurerm_virtual_network.loja.id
  allow_forwarded_traffic   = true
  allow_gateway_transit     = true # o hub empresta a VPN dele
}

resource "azurerm_virtual_network_peering" "loja_hub" {
  name                      = "loja-para-hub"
  resource_group_name       = azurerm_resource_group.loja.name
  virtual_network_name      = azurerm_virtual_network.loja.name
  remote_virtual_network_id = azurerm_virtual_network.hub.id
  allow_forwarded_traffic   = true
}
```

```bash
az network vnet peering list --resource-group rg-loja-prod --vnet-name vnet-loja-prod \
  --query "[].{nome:name, estado:peeringState}" --output table
```

O estado precisa ser `Connected` **nos dois**. `Initiated` quer dizer que falta o outro lado.

## As opções que confundem

| Opção | Ligue quando |
| --- | --- |
| `allow_forwarded_traffic` | O tráfego que chega foi **repassado** por um firewall no meio |
| `allow_gateway_transit` | Este lado tem a VPN e vai **emprestá-la** |
| `use_remote_gateways` | Este lado vai **usar** a VPN do outro |

## Custo e limites

- Paga-se por **GB**, na entrada **e** na saída. Entre regiões (**global peering**), é mais caro.
- As faixas **não podem se sobrepor**. É aqui que o `10.0.0.0/16` repetido cobra a conta.
- Um NSG que nega continua negando: o peering abre o portão, não dispensa o porteiro.

> [!atencao] "Está ligado, mas não resolve o nome"
>
> O peering liga **IPs**, não **DNS**. Se a máquina usa um nome de uma zona privada, vincule a zona às **duas** VNets. Veja [Azure DNS](/conceitos/azure-dns).
