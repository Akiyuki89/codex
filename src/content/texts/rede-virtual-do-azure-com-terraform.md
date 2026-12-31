> [!definicao]
>
> A **VNet** é a rede particular do Azure. As **sub-redes** a dividem, e o **NSG** (*network security group*) diz quem entra em cada uma.

> [!analogia] A lista do porteiro
>
> O porteiro lê a lista **de cima para baixo** e obedece à **primeira linha que serve**. “1. Entregador, pode. 2. Ninguém mais.” Se a ordem estiver trocada, o entregador fica na rua.

```animacao
primeira-linha-que-serve-terraform
```

## O código

```hcl main.tf
terraform {
  required_providers {
    azurerm = {
      source  = "hashicorp/azurerm"
      version = "~> 5.0"
    }
  }
}

provider "azurerm" {
  features {}
}

resource "azurerm_resource_group" "loja" {
  name     = "rg-loja"
  location = "brazilsouth"
}

resource "azurerm_virtual_network" "loja" {
  name                = "vnet-loja"
  resource_group_name = azurerm_resource_group.loja.name
  location            = azurerm_resource_group.loja.location
  address_space       = ["10.0.0.0/16"]
}

resource "azurerm_subnet" "aplicacao" {
  name                 = "snet-aplicacao"
  resource_group_name  = azurerm_resource_group.loja.name
  virtual_network_name = azurerm_virtual_network.loja.name
  address_prefixes     = ["10.0.0.0/23"]
}

resource "azurerm_subnet" "banco" {
  name                 = "snet-banco"
  resource_group_name  = azurerm_resource_group.loja.name
  virtual_network_name = azurerm_virtual_network.loja.name
  address_prefixes     = ["10.0.4.0/24"]

  delegation {
    name = "postgres"
    service_delegation {
      name    = "Microsoft.DBforPostgreSQL/flexibleServers"
      actions = ["Microsoft.Network/virtualNetworks/subnets/join/action"]
    }
  }
}

resource "azurerm_network_security_group" "banco" {
  name                = "nsg-banco"
  resource_group_name = azurerm_resource_group.loja.name
  location            = azurerm_resource_group.loja.location

  security_rule {
    name                       = "aplicacao-no-banco"
    priority                   = 100
    direction                  = "Inbound"
    access                     = "Allow"
    protocol                   = "Tcp"
    source_address_prefix      = "10.0.0.0/23"
    source_port_range          = "*"
    destination_address_prefix = "*"
    destination_port_range     = "5432"
  }

  security_rule {
    name                       = "mais-ninguem"
    priority                   = 200
    direction                  = "Inbound"
    access                     = "Deny"
    protocol                   = "*"
    source_address_prefix      = "*"
    source_port_range          = "*"
    destination_address_prefix = "*"
    destination_port_range     = "*"
  }
}

resource "azurerm_subnet_network_security_group_association" "banco" {
  subnet_id                 = azurerm_subnet.banco.id
  network_security_group_id = azurerm_network_security_group.banco.id
}
```

```text terraform validate
Success! The configuration is valid.
```

## Por que negar no fim?

O Azure já traz uma regra de fábrica que libera **toda a rede virtual**. Sem a linha 200, qualquer sub-rede alcançaria o banco.

## A delegação

Alguns serviços, como o PostgreSQL e o App Service, pedem uma sub-rede **só para eles**. A `delegation` é a entrega das chaves. Nada mais entra ali.

## Diferenças para a AWS

| | AWS | Azure |
| --- | --- | --- |
| Sub-rede | Presa a uma zona | Cobre **todas** as zonas da região |
| Firewall preso em | Recurso | Sub-rede ou placa de rede |
| Regra de negar | Não existe no security group | Existe, com prioridade |
| Apontar para um grupo | `referenced_security_group_id` | *Application security group* |

## Saída para a internet

Redes novas não dão mais saída automática às máquinas. Quem precisa sair usa um NAT Gateway:

```hcl exemplo
resource "azurerm_subnet_nat_gateway_association" "aplicacao" {
  subnet_id      = azurerm_subnet.aplicacao.id
  nat_gateway_id = azurerm_nat_gateway.loja.id
}
```

> [!sim] Numere de 100 em 100
>
> Sobra espaço para encaixar uma regra no meio sem renumerar tudo.

> [!nao] `subnet { }` dentro da rede e também em `azurerm_subnet`
>
> Os dois brigam: cada `apply` apaga as sub-redes do outro. Escolha um jeito.

> [!atencao] Só validado
>
> O provider aceitou o código. Nenhum recurso foi criado em uma assinatura real.
