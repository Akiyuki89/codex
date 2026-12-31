> [!definicao]
>
> O **AKS** é o Kubernetes gerenciado do Azure. O recurso do cluster já traz um **grupo de servidores de sistema**, e os demais se acrescentam à parte.

> [!analogia] O prédio com zelador
>
> Você compra as salas, e o condomínio traz o **zelador e a casa de máquinas**. As salas de trabalho são suas. A casa de máquinas não é lugar para guardar suas caixas.

```animacao
casa-de-maquinas-terraform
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

variable "grupo_de_admins" {
  type        = string
  description = "ID do grupo no Entra ID que administra o cluster."
}

resource "azurerm_resource_group" "loja" {
  name     = "rg-loja"
  location = "brazilsouth"
}

resource "azurerm_kubernetes_cluster" "loja" {
  name                = "aks-loja"
  resource_group_name = azurerm_resource_group.loja.name
  location            = azurerm_resource_group.loja.location
  dns_prefix          = "loja"
  sku_tier            = "Standard"

  automatic_upgrade_channel = "patch"
  local_account_disabled    = true
  oidc_issuer_enabled       = true
  workload_identity_enabled = true

  default_node_pool {
    name                         = "sistema"
    vm_size                      = "Standard_D2s_v5"
    node_count                   = 2
    zones                        = ["1", "2", "3"]
    only_critical_addons_enabled = true
    temporary_name_for_rotation  = "temporario"
  }

  identity {
    type = "SystemAssigned"
  }

  azure_active_directory_role_based_access_control {
    azure_rbac_enabled     = true
    admin_group_object_ids = [var.grupo_de_admins]
  }

  node_provisioning_profile {
    mode = "Manual"
  }

  network_profile {
    network_plugin      = "azure"
    network_plugin_mode = "overlay"
    network_data_plane  = "cilium"
    network_policy      = "cilium"
  }

  api_server_access_profile {
    authorized_ip_ranges = ["203.0.113.10/32"]
  }
}

resource "azurerm_kubernetes_cluster_node_pool" "trabalho" {
  name                  = "trabalho"
  kubernetes_cluster_id = azurerm_kubernetes_cluster.loja.id
  vm_size               = "Standard_D2s_v5"
  auto_scaling_enabled  = true
  min_count             = 1
  max_count             = 5
  zones                 = ["1", "2", "3"]
}
```

```text terraform validate
Success! The configuration is valid.
```

## Entrar

```bash
az aks get-credentials -g rg-loja -n aks-loja
kubelogin convert-kubeconfig -l azurecli
kubectl get nodes
```

Com `local_account_disabled`, não existe uma senha de administrador para copiar. Cada pessoa entra com o próprio usuário.

## Linha por linha

| Trecho | Por quê |
| --- | --- |
| `only_critical_addons_enabled` | Na casa de máquinas, só o que é do sistema |
| `temporary_name_for_rotation` | Permite trocar o tamanho da máquina sem recriar o cluster |
| `network_plugin_mode = "overlay"` | Os pods não gastam endereços da sua rede |
| `node_provisioning_profile` | `Manual`: você define os grupos. Com `Auto`, o AKS escolhe os servidores. É obrigatório na versão 5 |
| `workload_identity_enabled` | O pod entra no Azure sem senha |
| `sku_tier = "Standard"` | Garantia de disponibilidade. O `Free` serve para estudar |

## O grupo que você não criou

Depois do `apply`, aparece um segundo grupo: `MC_rg-loja_aks-loja_brazilsouth`. Ali moram os servidores e discos que **o AKS** administra. Não mexa nele à mão: o cluster desfaz ou quebra.

## Ligar ao registro de imagens

```hcl exemplo
resource "azurerm_role_assignment" "aks_baixa_imagens" {
  scope                            = azurerm_container_registry.loja.id
  role_definition_name             = "AcrPull"
  principal_id                     = azurerm_kubernetes_cluster.loja.kubelet_identity[0].object_id
  skip_service_principal_aad_check = true
}
```

Sem isso, os pods ficam em `ImagePullBackOff`.

## Os três lado a lado

| | EKS | GKE | AKS |
| --- | --- | --- | --- |
| Modo sem cuidar de servidores | Auto Mode | Autopilot | Automatic |
| Painel de controle | Pago por hora | Pago, com uma cota grátis | Grátis no `Free`, pago no `Standard` |
| Login das pessoas | IAM | IAM do Google | Entra ID |

> [!sim] Um projeto para o cluster, outro para o que roda nele
>
> O mesmo conselho do [EKS](/conceitos/eks-com-terraform).

> [!nao] Deixar `automatic_upgrade_channel` e fixar `kubernetes_version`
>
> O Azure atualiza, e o Terraform quer voltar. Escolha quem manda, ou use `ignore_changes`.

> [!atencao] Só validado
>
> O provider aceitou o código, e nenhum cluster foi criado.
