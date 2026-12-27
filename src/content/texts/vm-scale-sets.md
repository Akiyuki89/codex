> [!definicao]
>
> Um **Virtual Machine Scale Set** (VMSS) é um grupo de VMs iguais, criadas de um **molde**. Você diz quantas quer, e o Azure mantém esse número.

> [!analogia] Forma de bolo
>
> Você não faz bolos um por um, decorando cada um. Tem uma **forma**. Queimou um? Joga fora e assa outro igual. Chegou mais gente? Assa mais.

```animacao
forma-de-bolo
```

## Flexible ou Uniform

| | Flexible | Uniform |
| --- | --- | --- |
| Situação | **Recomendado** para novos | Antigo, ainda suportado |
| As instâncias são | VMs comuns, com os comandos comuns | Um tipo próprio |
| Misturar Spot e comum | Sim | Não |
| Misturar tamanhos | Sim | Não |
| Máximo | 1.000 | 1.000 com imagem do Marketplace |

## Criar

```hcl vmss.tf
resource "azurerm_orchestrated_virtual_machine_scale_set" "web" {
  name                        = "vmss-web"
  resource_group_name         = azurerm_resource_group.loja.name
  location                    = azurerm_resource_group.loja.location
  platform_fault_domain_count = 1 # o Azure espalha o máximo que puder
  zones                       = ["1", "2", "3"]
  sku_name                    = "Standard_D2as_v5"
  instances                   = 3

  os_profile {
    custom_data = base64encode(file("${path.module}/preparar.yaml"))

    linux_configuration {
      admin_username                  = "operador"
      disable_password_authentication = true

      admin_ssh_key {
        username   = "operador"
        public_key = var.ssh_publica
      }
    }
  }

  source_image_reference {
    publisher = "Canonical"
    offer     = "ubuntu-24_04-lts"
    sku       = "server"
    version   = "latest"
  }

  os_disk {
    caching              = "ReadWrite"
    storage_account_type = "StandardSSD_LRS"
  }

  network_interface {
    name    = "nic"
    primary = true

    ip_configuration {
      name                                   = "interna"
      primary                                = true
      subnet_id                              = azurerm_subnet.app.id
      load_balancer_backend_address_pool_ids = [azurerm_lb_backend_address_pool.web.id]
    }
  }

  # sem isto, o Azure sabe se a VM está ligada, mas não se a aplicação responde
  extension {
    name                               = "saude"
    publisher                          = "Microsoft.ManagedServices"
    type                               = "ApplicationHealthLinux"
    type_handler_version               = "2.0"
    auto_upgrade_minor_version_enabled = true
    settings = jsonencode({
      protocol    = "http"
      port        = 8080
      requestPath = "/saude"
    })
  }

  automatic_instance_repair {
    enabled      = true
    grace_period = "PT10M"
  }

  lifecycle {
    ignore_changes = [instances] # quem manda no número é o autoscale
  }
}
```

> [!atencao] Terraform e autoscale brigando
>
> Sem o `ignore_changes`, cada `terraform apply` volta o número para 3, no meio do pico. É um dos incidentes mais comuns com escala automática.

## Trocar a versão

Mudar o molde **não** muda as máquinas que já existem. A política de atualização decide:

| Política | O que faz |
| --- | --- |
| **Manual** | Nada, até você mandar |
| **Automatic** | Troca todas, **sem ordem garantida** |
| **Rolling** | Troca em lotes, conferindo a saúde |

Em produção, use **Rolling**.

> [!sim] Máquina sem memória
>
> Sessão no [Redis](/conceitos/azure-managed-redis), arquivos no [Blob](/conceitos/azure-blob-storage), logs no [Azure Monitor](/conceitos/azure-monitor). Se perder uma instância dói, ela está guardando algo que não devia.
