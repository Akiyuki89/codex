> [!definicao]
>
> Uma **imagem** é a foto de um disco pronto, de onde VMs novas são copiadas. O **cloud-init** é uma lista de tarefas que o Linux executa **na primeira vez** em que liga.

> [!analogia] Bolo pronto ou receita
>
> Com **cloud-init**, cada máquina recebe a **receita** e assa o próprio bolo: demora, e às vezes falta ovo. Com **imagem própria**, o bolo já vem **assado**: é só servir.

```animacao
receita-ou-bolo
```

## A receita: cloud-init

```yaml preparar.yaml
#cloud-config
package_update: true
packages:
  - nginx
write_files:
  - path: /var/www/html/saude
    content: "ok"
runcmd:
  - systemctl enable --now nginx
```

No Terraform, ela entra em `custom_data`, codificada:

```hcl vm-com-receita.tf
locals {
  receita = base64encode(file("${path.module}/preparar.yaml"))
}
```

Deu errado? Dentro da VM:

```bash
cloud-init status --long
sudo cat /var/log/cloud-init-output.log
```

## O bolo: imagem própria

A **Azure Compute Gallery** guarda as imagens com versão e as copia para outras regiões.

```hcl galeria.tf
resource "azurerm_shared_image_gallery" "loja" {
  name                = "gal_loja"
  resource_group_name = azurerm_resource_group.loja.name
  location            = azurerm_resource_group.loja.location
}

resource "azurerm_shared_image" "web" {
  name                = "loja-web"
  gallery_name        = azurerm_shared_image_gallery.loja.name
  resource_group_name = azurerm_resource_group.loja.name
  location            = azurerm_resource_group.loja.location
  os_type             = "Linux"
  hyper_v_generation  = "V2"

  identifier {
    publisher = "loja"
    offer     = "web"
    sku       = "ubuntu-2404"
  }
}
```

As versões são geradas no pipeline com o **Packer** ou com o **Azure Image Builder**.

| | cloud-init | Imagem própria |
| --- | --- | --- |
| Tempo até atender | Minutos | Segundos após ligar |
| Depende da internet na hora | Sim | Não |
| Manutenção | Pouca | Refazer todo mês, com as correções |
| Bom para | Começar, poucas VMs | Escala automática |

> [!sim] Misture os dois
>
> Na imagem, o que é pesado e muda pouco. No cloud-init, só a configuração daquele ambiente.

> [!nao] Senha no cloud-init
>
> O `custom_data` fica gravado na VM e legível para quem entrar nela. Busque segredos no [Key Vault](/conceitos/azure-key-vault), com a [identidade](/conceitos/managed-identities) da máquina.

> [!atencao] Imagem velha é máquina vulnerável
>
> Uma imagem de oito meses atrás nasce com oito meses de falhas conhecidas. Refaça todo mês, **mesmo sem mudar nada**, e apague as antigas.
