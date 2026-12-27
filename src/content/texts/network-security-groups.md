> [!definicao]
>
> Um **Network Security Group** (NSG) é uma lista de regras que **permite ou nega** tráfego em uma sub-rede ou placa de rede, olhando origem, destino, porta e protocolo.

> [!analogia] Lista na portaria
>
> O porteiro lê a lista **de cima para baixo**. Achou o seu nome? Faz o que está escrito e **para de ler**. Na última linha está: *"quem não estiver na lista não entra"*.

```animacao
lista-na-portaria
```

## As regras que já vêm

Entrada:

| Prioridade | Origem | Decisão |
| --- | --- | --- |
| 65000 | A própria VNet | Permite |
| 65001 | Balanceador do Azure | Permite |
| 65500 | Qualquer um | **Nega** |

Na saída, a VNet e a **internet inteira** são permitidas. Você não apaga essas regras, mas as suas (de 100 a 4096) são lidas **antes**.

> [!atencao] A regra 65000 é generosa
>
> *VirtualNetwork* inclui as redes ligadas por peering e as da empresa conectadas por VPN. Ou seja: por padrão, uma máquina invadida em **qualquer** canto fala com o seu banco. Quem quer isolar precisa **negar** e liberar só o necessário.

## Montar a lista

```hcl nsg.tf
resource "azurerm_network_security_group" "app" {
  name                = "nsg-app"
  resource_group_name = azurerm_resource_group.loja.name
  location            = azurerm_resource_group.loja.location

  security_rule {
    name                       = "https-do-front-door"
    priority                   = 100
    direction                  = "Inbound"
    access                     = "Allow"
    protocol                   = "Tcp"
    source_address_prefix      = "AzureFrontDoor.Backend" # service tag
    source_port_range          = "*"
    destination_address_prefix = "*"
    destination_port_range     = "443"
  }

  security_rule {
    name                       = "sonda-do-balanceador"
    priority                   = 110
    direction                  = "Inbound"
    access                     = "Allow"
    protocol                   = "*"
    source_address_prefix      = "AzureLoadBalancer"
    source_port_range          = "*"
    destination_address_prefix = "*"
    destination_port_range     = "*"
  }

  security_rule {
    name                       = "negar-o-resto"
    priority                   = 4096
    direction                  = "Inbound"
    access                     = "Deny"
    protocol                   = "*"
    source_address_prefix      = "*"
    source_port_range          = "*"
    destination_address_prefix = "*"
    destination_port_range     = "*"
  }
}

resource "azurerm_subnet_network_security_group_association" "app" {
  subnet_id                 = azurerm_subnet.app.id
  network_security_group_id = azurerm_network_security_group.app.id
}
```

> [!sim] Numere de 10 em 10
>
> 100, 110, 120. Um dia você vai precisar de uma regra **entre** duas. Com 100, 101 e 102, precisa renumerar tudo.

## Nomes no lugar de IPs

- **Service tag:** um nome mantido pela Microsoft, como `Storage.BrazilSouth`, `AzureFrontDoor.Backend` ou `Internet`. A lista de IPs por trás muda sozinha.
- **Application Security Group (ASG):** um nome **seu**. Você marca as placas como `web` ou `banco` e escreve *"web fala com banco na 5432"*. Máquina nova? Basta marcar.

```hcl asg.tf
resource "azurerm_application_security_group" "web" {
  name                = "asg-web"
  resource_group_name = azurerm_resource_group.loja.name
  location            = azurerm_resource_group.loja.location
}
```

> [!dominio]
>
> O NSG tem **memória** (*stateful*): se o pedido entrou, a resposta sai sem precisar de regra. E mudar uma regra **não derruba** conexões já abertas em todos os casos. Depois de bloquear alguém em um incidente, reinicie a conexão ou a máquina.

> [!nao] Porta 22 aberta para o mundo
>
> Uma VM com SSH ou RDP aberto para `Internet` recebe tentativas de senha em **minutos**. Use [Azure Bastion](/conceitos/azure-bastion) ou VPN.
