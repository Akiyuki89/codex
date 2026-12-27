> [!definicao]
>
> Uma **VM** é um computador completo rodando dentro de um computador muito maior da Microsoft. Você escolhe processador, memória, disco e sistema, e paga **por segundo ligado**.

> [!analogia] Quarto de hotel
>
> O prédio, a luz e a segurança são do hotel. **Dentro do quarto, a bagunça é sua.** Sair para passear não encerra a diária: você só para de pagar quando **faz o check-out**.

```animacao
check-out
```

## As peças de uma VM

```arvore
rg-loja-prod/
├── vm-relatorios # processador e memória
├── osdisk-relatorios # o disco do sistema
├── nic-relatorios # a placa de rede, com o IP privado
└── id-app # a identidade, para não usar senha
```

São **recursos separados**. Apagou a VM no portal sem marcar as caixinhas? O disco e o IP ficaram, e continuam na conta.

## Criar

```hcl vm.tf
resource "azurerm_network_interface" "relatorios" {
  name                = "nic-relatorios"
  resource_group_name = azurerm_resource_group.loja.name
  location            = azurerm_resource_group.loja.location

  ip_configuration {
    name                          = "interna"
    subnet_id                     = azurerm_subnet.app.id
    private_ip_address_allocation = "Dynamic"
  }
}

resource "azurerm_linux_virtual_machine" "relatorios" {
  name                  = "vm-relatorios"
  resource_group_name   = azurerm_resource_group.loja.name
  location              = azurerm_resource_group.loja.location
  size                  = "Standard_B2ats_v2"
  zone                  = "1"
  admin_username        = "operador"
  network_interface_ids = [azurerm_network_interface.relatorios.id]

  admin_ssh_key {
    username   = "operador"
    public_key = var.ssh_publica
  }

  os_disk {
    caching              = "ReadWrite"
    storage_account_type = "StandardSSD_LRS"
  }

  source_image_reference {
    publisher = "Canonical"
    offer     = "ubuntu-24_04-lts"
    sku       = "server"
    version   = "latest"
  }

  identity {
    type         = "UserAssigned"
    identity_ids = [azurerm_user_assigned_identity.app.id]
  }

  boot_diagnostics {} # permite ver a tela de boot quando ela não sobe
}

variable "ssh_publica" {
  type = string
}
```

Repare no que **não** está aí: IP público e senha. O acesso é pelo [Bastion](/conceitos/azure-bastion).

## Parada não é o mesmo que desalocada

| Estado | Como chegou | Cobra a máquina? | Cobra o disco? |
| --- | --- | --- | --- |
| **Running** | Ligada | Sim | Sim |
| **Stopped** | `shutdown` por dentro | **Sim** | Sim |
| **Deallocated** | `az vm deallocate` | Não | Sim |

```bash
az vm deallocate --resource-group rg-loja-prod --name vm-relatorios
az vm get-instance-view --resource-group rg-loja-prod --name vm-relatorios \
  --query "instanceView.statuses[1].displayStatus" --output tsv
```

> [!atencao] Desalocar devolve o lugar
>
> Ao desalocar, a máquina física vai para outro cliente. Ao ligar de novo, você **pode** não encontrar vaga daquele tamanho, e o disco temporário volta **vazio**.

> [!sim] VM é a última opção, não a primeira
>
> É a que mais dá trabalho. Antes, pergunte se [App Service](/conceitos/azure-app-service) ou [Container Apps](/conceitos/azure-container-apps) resolvem. VM é para sistema antigo, licença presa à máquina ou software que exige controle do sistema.
