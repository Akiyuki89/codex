> [!definicao]
>
> **Disponibilidade** é continuar atendendo quando algo quebra. Com VMs, isso significa ter **duas ou mais**, em lugares que não falham juntos.

> [!analogia] Os ovos e as cestas
>
> Dez ovos em uma cesta é **uma** queda. O **availability set** usa duas cestas **na mesma mesa**. As **zonas** usam cestas em **casas diferentes**.

```animacao
ovos-e-cestas-azure
```

## As opções

| | Protege contra | Compromisso (SLA) |
| --- | --- | --- |
| Uma VM com Premium SSD | Quase nada | 99,9%: até 43 min por mês |
| **Availability set** | Falha de armário, manutenção | 99,95%: até 22 min |
| **Zonas** | Falha de um prédio inteiro | 99,99%: até 4 min |

Para projetos novos em regiões com zonas, como a Brazil South, use **zonas**. O availability set ficou para regiões sem elas e sistemas antigos.

```hcl duas-zonas.tf
resource "azurerm_network_interface" "api" {
  for_each = toset(["1", "2"])

  name                = "nic-api-${each.key}"
  resource_group_name = azurerm_resource_group.loja.name
  location            = azurerm_resource_group.loja.location

  ip_configuration {
    name                          = "interna"
    subnet_id                     = azurerm_subnet.app.id
    private_ip_address_allocation = "Dynamic"
  }
}

resource "azurerm_linux_virtual_machine" "api" {
  for_each = toset(["1", "2"])

  name                  = "vm-api-${each.key}"
  resource_group_name   = azurerm_resource_group.loja.name
  location              = azurerm_resource_group.loja.location
  zone                  = each.key # uma em cada prédio
  size                  = "Standard_D2as_v5"
  admin_username        = "operador"
  network_interface_ids = [azurerm_network_interface.api[each.key].id]

  admin_ssh_key {
    username   = "operador"
    public_key = var.ssh_publica
  }

  os_disk {
    caching              = "ReadWrite"
    storage_account_type = "Premium_LRS"
  }

  source_image_reference {
    publisher = "Canonical"
    offer     = "ubuntu-24_04-lts"
    sku       = "server"
    version   = "latest"
  }
}
```

> [!atencao] Um disco mora em uma zona
>
> Um disco **LRS** só pode ser ligado a VMs da **própria** zona. Se o prédio cai, os dados ficam presos lá. Para levar o disco a outra zona, ele precisa ser **ZRS**.

## Quando perto é melhor

Um **proximity placement group** faz o contrário: pede VMs **o mais perto possível**, para latência mínima. É para sistemas que trocam milhares de mensagens por segundo. Usá-lo é aceitar mais risco em troca de velocidade.

> [!dominio]
>
> SLA **não é garantia de funcionamento**, é regra de **desconto**. Se a Microsoft descumprir, você recebe crédito em parte da fatura **daquele serviço**, e precisa pedir. O prejuízo da loja parada continua seu.
