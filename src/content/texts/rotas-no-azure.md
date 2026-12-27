> [!definicao]
>
> Uma **rota** diz para onde mandar o tráfego de cada faixa de endereços. O Azure cria as básicas. As suas, chamadas **user-defined routes** (UDR), desviam o caminho.

> [!analogia] Placas na estrada
>
> *"Centro: em frente. Praia: à direita. Todo o resto: rodovia."* A placa mais **específica** ganha: quem vai à Praia do Forte segue a placa da **Praia do Forte**, não a da praia em geral.

```animacao
desvio-pela-balanca
```

## As rotas que já existem

| Destino | Próximo salto |
| --- | --- |
| A própria VNet | Direto |
| VNets ligadas por peering | Direto |
| `0.0.0.0/0` (todo o resto) | Internet |

## Desviar a saída para o firewall

```hcl rotas.tf
resource "azurerm_route_table" "app" {
  name                = "rt-app"
  resource_group_name = azurerm_resource_group.loja.name
  location            = azurerm_resource_group.loja.location

  route {
    name                   = "tudo-pelo-firewall"
    address_prefix         = "0.0.0.0/0"
    next_hop_type          = "VirtualAppliance"
    next_hop_in_ip_address = "10.0.1.4"
  }
}

resource "azurerm_subnet_route_table_association" "app" {
  subnet_id      = azurerm_subnet.app.id
  route_table_id = azurerm_route_table.app.id
}
```

## Quem ganha quando há várias

```fluxo
A faixa mais específica
Empatou? A sua rota (UDR)
Depois, a que veio por BGP
Por último, a do sistema
```

## Descobrir o caminho de verdade

A tabela que vale é a soma de tudo. Peça ao Azure:

```bash
az network nic show-effective-route-table --name nic-vm-web-01 --resource-group rg-loja-prod --output table

# "para onde iria um pacote daqui para lá?"
az network watcher show-next-hop --resource-group rg-loja-prod --vm vm-web-01 \
  --source-ip 10.10.0.4 --dest-ip 8.8.8.8
```

> [!atencao] Rota assimétrica
>
> O pedido entra por um caminho, e a resposta sai **por outro**, pelo firewall. O firewall vê uma resposta sem pedido e **joga fora**. O sintoma é uma conexão que simplesmente trava. Desvie a ida **e** a volta, ou nenhuma.

> [!nao] Rota com salto None como segurança
>
> Mandar para `None` descarta o tráfego e funciona. Mas a intenção fica escondida em uma placa. Para **proibir**, use NSG ou firewall, que registram quem tentou.
