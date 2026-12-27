> [!definicao]
>
> Uma **Spot VM** usa capacidade que está **sobrando** na Microsoft, com desconto de até **90%**. Em troca, ela pode ser **retirada a qualquer momento**.

> [!analogia] Passagem em lista de espera
>
> Você voa por uma fração do preço, no lugar que sobrou. Mas, se aparecer quem pagou a tarifa cheia, **você desce**, com pouco aviso.

```animacao
lista-de-espera
```

```ramos
Se a máquina sumir agora, o que acontece?
O trabalho recomeça de onde parou -> Spot é perfeita
Perde alguns minutos de processamento -> Spot serve
O site sai do ar ou os dados somem -> Use uma VM comum
```

## Criar

```hcl spot.tf
resource "azurerm_network_interface" "lote" {
  name                = "nic-lote"
  resource_group_name = azurerm_resource_group.loja.name
  location            = azurerm_resource_group.loja.location

  ip_configuration {
    name                          = "interna"
    subnet_id                     = azurerm_subnet.app.id
    private_ip_address_allocation = "Dynamic"
  }
}

resource "azurerm_linux_virtual_machine" "lote" {
  name                  = "vm-lote"
  resource_group_name   = azurerm_resource_group.loja.name
  location              = azurerm_resource_group.loja.location
  size                  = "Standard_D4as_v5"
  admin_username        = "operador"
  network_interface_ids = [azurerm_network_interface.lote.id]

  priority        = "Spot"
  eviction_policy = "Delete" # ou Deallocate, que mantém o disco (e a cobrança dele)
  max_bid_price   = -1       # aceita até o preço cheio: só sai por falta de vaga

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
}
```

## Ouvir o aviso

Dentro da VM, os **Scheduled Events** avisam. Pergunte a cada poucos segundos:

```bash
curl -s -H "Metadata:true" --noproxy "*" \
  "http://169.254.169.254/metadata/scheduledevents?api-version=2020-07-01"
```

Quando aparecer `"EventType": "Preempt"`, você tem uns **30 segundos**: pare de pegar trabalho novo, salve o progresso e saia.

> [!atencao] O aviso é um esforço, não uma promessa
>
> A documentação fala em *best effort*. Grave o progresso **durante** o trabalho, e não só quando o aviso chegar.

> [!sim] Mistura saudável
>
> Em um [scale set](/conceitos/vm-scale-sets), mantenha uma base de VMs comuns e o excedente em Spot. No [AKS](/conceitos/escala-no-aks), faça o mesmo com dois grupos de nós. O preço muda por tamanho e região: aceite **vários** tamanhos para ser retirado menos vezes.
