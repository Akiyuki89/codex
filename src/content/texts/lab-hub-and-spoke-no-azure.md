> [!definicao]
>
> Neste laboratório, você cria um **hub** e dois **spokes**, prova que os spokes não se enxergam e resolve isso com um roteador e uma rota.

> [!analogia] Duas ruas sem saída
>
> Cada rua (*spoke*) dá na mesma **praça** (*hub*). Mas ninguém pôs uma placa. Sem alguém na praça dizendo *"a rua B é por ali"*, quem vem da rua A **para na praça**.

> [!nao] Ele cria recursos pagos
>
> São três VMs pequenas, que custam alguns centavos de dólar por hora. Faça em uma assinatura de testes e **destrua no fim**.

```animacao
placa-na-praca
```

## 1. Os arquivos

```hcl main.tf
terraform {
  required_providers {
    azurerm = {
      source  = "hashicorp/azurerm"
      version = "~> 5.16"
    }
  }
}

provider "azurerm" {
  features {}
  subscription_id                 = var.subscription_id
  resource_provider_registrations = "core"
}

variable "subscription_id" {
  type = string
}

variable "ssh_publica" {
  type        = string
  description = "Conteúdo da sua chave pública, por exemplo ~/.ssh/id_ed25519.pub"
}

variable "com_rota" {
  type        = bool
  default     = false
  description = "Comece com false. Mude para true no passo 4."
}

locals {
  redes = {
    hub    = "10.0.0.0/16"
    spokea = "10.1.0.0/16"
    spokeb = "10.2.0.0/16"
  }
  spokes = { for nome, faixa in local.redes : nome => faixa if nome != "hub" }
}

resource "azurerm_resource_group" "lab" {
  name     = "rg-lab-rede"
  location = "brazilsouth"
  tags     = { finalidade = "laboratorio" }
}
```

```hcl rede.tf
resource "azurerm_virtual_network" "rede" {
  for_each = local.redes

  name                = "vnet-${each.key}"
  resource_group_name = azurerm_resource_group.lab.name
  location            = azurerm_resource_group.lab.location
  address_space       = [each.value]
}

resource "azurerm_subnet" "vms" {
  for_each = local.redes

  name                            = "vms"
  resource_group_name             = azurerm_resource_group.lab.name
  virtual_network_name            = azurerm_virtual_network.rede[each.key].name
  address_prefixes                = [cidrsubnet(each.value, 8, 1)]
  default_outbound_access_enabled = true # só no laboratório; em produção, NAT Gateway
}

resource "azurerm_virtual_network_peering" "ida" {
  for_each = local.spokes

  name                      = "hub-para-${each.key}"
  resource_group_name       = azurerm_resource_group.lab.name
  virtual_network_name      = azurerm_virtual_network.rede["hub"].name
  remote_virtual_network_id = azurerm_virtual_network.rede[each.key].id
  allow_forwarded_traffic   = true
}

resource "azurerm_virtual_network_peering" "volta" {
  for_each = local.spokes

  name                      = "${each.key}-para-hub"
  resource_group_name       = azurerm_resource_group.lab.name
  virtual_network_name      = azurerm_virtual_network.rede[each.key].name
  remote_virtual_network_id = azurerm_virtual_network.rede["hub"].id
  allow_forwarded_traffic   = true
}

resource "azurerm_route_table" "pelo_hub" {
  name                = "rt-pelo-hub"
  resource_group_name = azurerm_resource_group.lab.name
  location            = azurerm_resource_group.lab.location

  dynamic "route" {
    for_each = var.com_rota ? [1] : []

    content {
      name                   = "outras-redes"
      address_prefix         = "10.0.0.0/8"
      next_hop_type          = "VirtualAppliance"
      next_hop_in_ip_address = "10.0.1.4"
    }
  }
}

resource "azurerm_subnet_route_table_association" "spoke" {
  for_each = local.spokes

  subnet_id      = azurerm_subnet.vms[each.key].id
  route_table_id = azurerm_route_table.pelo_hub.id
}
```

```hcl vms.tf
resource "azurerm_network_interface" "vm" {
  for_each = local.redes

  name                  = "nic-${each.key}"
  resource_group_name   = azurerm_resource_group.lab.name
  location              = azurerm_resource_group.lab.location
  ip_forwarding_enabled = each.key == "hub" # deixa passar pacotes que não são para ela

  ip_configuration {
    name                          = "principal"
    subnet_id                     = azurerm_subnet.vms[each.key].id
    private_ip_address_allocation = "Static"
    private_ip_address            = cidrhost(azurerm_subnet.vms[each.key].address_prefixes[0], 4)
  }
}

resource "azurerm_linux_virtual_machine" "vm" {
  for_each = local.redes

  name                  = "vm-${each.key}"
  resource_group_name   = azurerm_resource_group.lab.name
  location              = azurerm_resource_group.lab.location
  size                  = "Standard_B2ats_v2"
  admin_username        = "aluno"
  network_interface_ids = [azurerm_network_interface.vm[each.key].id]

  custom_data = base64encode(<<-YAML
    #cloud-config
    write_files:
      - path: /etc/sysctl.d/90-roteador.conf
        content: "net.ipv4.ip_forward=${each.key == "hub" ? 1 : 0}\n"
    runcmd:
      - sysctl --system
      - systemd-run --unit=pagina --working-directory=/srv python3 -m http.server 8080
  YAML
  )

  admin_ssh_key {
    username   = "aluno"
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

## 2. Subir

```bash
az login
export TF_VAR_subscription_id=$(az account show --query id --output tsv)
export TF_VAR_ssh_publica="$(cat ~/.ssh/id_ed25519.pub)"
terraform init
terraform apply
```

Nenhuma VM tem IP público. Você vai mandar comandos **pelo Azure**, sem SSH.

## 3. Provar que não funciona

```bash
testar() {
  az vm run-command invoke --resource-group rg-lab-rede --name vm-spokea \
    --command-id RunShellScript --query "value[0].message" --output tsv \
    --scripts "curl -sS -m 5 -o /dev/null -w '%{http_code}\n' http://$1:8080/ 2>&1"
}
testar 10.0.1.4   # hub: 200
testar 10.2.1.4   # spoke B: timeout
```

E por quê?

```bash
az network watcher show-next-hop --resource-group rg-lab-rede --vm vm-spokea \
  --source-ip 10.1.1.4 --dest-ip 10.2.1.4 --query nextHopType --output tsv
```

A resposta é `None`: o spoke A **não conhece** a rede 10.2. O *peering* não é transitivo.

## 4. Consertar

```bash
export TF_VAR_com_rota=true
terraform apply
```

Rode o `show-next-hop` de novo: agora é `VirtualAppliance`, com o IP `10.0.1.4`. E `testar 10.2.1.4` devolve **200**.

O caminho completo:

```fluxo
spoke A quer 10.2.1.4
A rota manda para 10.0.1.4, no hub
O hub repassa, pelo peering dele com B
B responde pelo mesmo caminho, pela rota dele
```

## 5. Quebre de propósito

| Mude | Preveja antes de testar |
| --- | --- |
| `ip_forwarding_enabled = false` no hub | O Azure descarta o que não é para ele |
| `allow_forwarded_traffic = false` nas voltas | O spoke B recusa o que veio de A |
| A rota só no spoke A | A ida funciona. E a volta? |

O último é o mais valioso: **toda conversa precisa dos dois sentidos**.

## 6. Destruir

```bash
terraform destroy
az group exists --name rg-lab-rede   # false
```

> [!dominio]
>
> Uma VM como roteador serve para aprender. Em produção, ela é um ponto único de falha. Use o [Azure Firewall](/conceitos/azure-firewall), que já tem zonas e regras, ou um [Virtual WAN](/conceitos/azure-virtual-wan), em que as redes se falam sem você escrever rotas.
