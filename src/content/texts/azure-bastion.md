> [!definicao]
>
> O **Azure Bastion** é um serviço gerenciado que abre SSH e RDP nas suas VMs pelo navegador ou pela CLI, **sem** que elas tenham IP público.

> [!analogia] O interfone do prédio
>
> Antes, cada apartamento tinha uma **porta para a rua**. Agora há uma entrada só, com porteiro e câmera. Você se identifica **uma vez**, e ele abre o andar certo.

```animacao
interfone
```

## Os modelos

| | Developer | Basic | Standard | Premium |
| --- | --- | --- | --- | --- |
| Preço | Grátis | US$ 0,19 por hora | Mais caro | O mais caro |
| Sub-rede própria | Não | `AzureBastionSubnet` | Sim | Sim |
| VMs em redes com peering | Não | Sim | Sim | Sim |
| Várias conexões ao mesmo tempo | Não | Sim | Sim | Sim |
| SSH pela **sua** CLI (túnel) | Não | Não | Sim | Sim |
| Gravar a sessão | Não | Não | Não | Sim |

O Basic dá cerca de **US$ 140 por mês**. Para estudar, o **Developer** basta, nas regiões em que existe.

```hcl bastion.tf
resource "azurerm_subnet" "bastion" {
  name                 = "AzureBastionSubnet" # nome obrigatório
  resource_group_name  = azurerm_resource_group.loja.name
  virtual_network_name = azurerm_virtual_network.hub.name
  address_prefixes     = ["10.0.3.0/26"]
}

resource "azurerm_public_ip" "bastion" {
  name                = "pip-bastion"
  resource_group_name = azurerm_resource_group.loja.name
  location            = azurerm_resource_group.loja.location
  allocation_method   = "Static"
  sku                 = "Standard"
  zones               = ["1", "2", "3"]
}

resource "azurerm_bastion_host" "hub" {
  name                = "bas-hub"
  resource_group_name = azurerm_resource_group.loja.name
  location            = azurerm_resource_group.loja.location
  sku                 = "Standard"
  tunneling_enabled   = true

  ip_configuration {
    name                 = "principal"
    subnet_id            = azurerm_subnet.bastion.id
    public_ip_address_id = azurerm_public_ip.bastion.id
  }
}
```

Com o túnel ligado, use o seu terminal e o seu login do Entra ID:

```bash
az extension add --name bastion
az network bastion ssh --name bas-hub --resource-group rg-loja-prod \
  --target-resource-id "$VM_ID" --auth-type AAD
```

Para entrar com `AAD`, a VM precisa da extensão `AADSSHLoginForLinux`, e você, do papel **Virtual Machine Administrator Login** ou **User Login**.

## Porta com hora marcada

O **just-in-time access**, do [Defender for Cloud](/conceitos/defender-for-cloud), mantém a porta 22 **fechada** e a abre por algumas horas, só para o seu IP, quando você pede. Ele combina com o Bastion, e não o substitui.

> [!sim] O melhor acesso é nenhum
>
> Se você entra na máquina toda semana para consertar algo, automatize o conserto. Para um comando avulso, `az vm run-command` executa sem abrir porta nenhuma.
