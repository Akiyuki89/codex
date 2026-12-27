> [!definicao]
>
> O **AKS** é o [Kubernetes](/conceitos/o-que-e-kubernetes) gerenciado do Azure. A Microsoft cuida do cérebro do cluster (*control plane*), e você cuida do que roda nele.

> [!analogia] Cozinha industrial alugada
>
> No **AKS Standard**, a gerência e o alvará são deles, mas você escolhe os **fogões**, limpa e troca. No **AKS Automatic**, os fogões aparecem conforme os pedidos. Você só leva a **receita**.

```animacao
cozinha-alugada
```

## Automatic ou Standard

| | Automatic | Standard |
| --- | --- | --- |
| Nós | Criados e trocados sozinhos | Você define os grupos |
| Atualizações | Ligadas de fábrica | Você configura |
| Rede, identidade e monitoramento | Prontos, no padrão recomendado | Você escolhe |
| Preço do cluster (dez. 2026) | US$ 0,16 por hora, mais vCPU | Free: zero; Standard: US$ 0,10 por hora |
| Bom para | **A maioria** | Exigências próprias, controle fino |

## Criar um Automatic

```hcl aks-automatic.tf
resource "azurerm_kubernetes_automatic_cluster" "loja" {
  name                = "aks-loja-prod"
  resource_group_name = azurerm_resource_group.loja.name
  location            = azurerm_resource_group.loja.location

  identity {
    type = "SystemAssigned"
  }
}
```

## Criar um Standard

```hcl aks.tf
resource "azurerm_user_assigned_identity" "aks" {
  name                = "id-aks-loja"
  resource_group_name = azurerm_resource_group.loja.name
  location            = azurerm_resource_group.loja.location
}

resource "azurerm_kubernetes_cluster" "loja" {
  name                = "aks-loja-prod"
  resource_group_name = azurerm_resource_group.loja.name
  location            = azurerm_resource_group.loja.location
  dns_prefix          = "loja"
  sku_tier            = "Standard" # com SLA; o Free é para estudo

  # entrar só pelo Entra ID, sem conta local
  local_account_disabled = true

  azure_active_directory_role_based_access_control {
    azure_rbac_enabled = true
    tenant_id          = data.azuread_client_config.atual.tenant_id
  }

  identity {
    type         = "UserAssigned"
    identity_ids = [azurerm_user_assigned_identity.aks.id]
  }

  # só para as peças do próprio Kubernetes
  default_node_pool {
    name                         = "sistema"
    vm_size                      = "Standard_D2as_v5"
    node_count                   = 3
    zones                        = ["1", "2", "3"]
    only_critical_addons_enabled = true
    vnet_subnet_id               = azurerm_subnet.app.id

    upgrade_settings {
      max_surge = "33%"
    }
  }

  network_profile {
    network_plugin      = "azure"
    network_plugin_mode = "overlay"
    network_data_plane  = "cilium"
    network_policy      = "cilium"
  }

  node_provisioning_profile {
    mode = "Manual"
  }

  workload_identity_enabled = true
}

resource "azurerm_kubernetes_cluster_node_pool" "apps" {
  name                  = "apps"
  kubernetes_cluster_id = azurerm_kubernetes_cluster.loja.id
  vm_size               = "Standard_D4as_v5"
  zones                 = ["1", "2", "3"]
  auto_scaling_enabled  = true
  min_count             = 3
  max_count             = 12
  vnet_subnet_id        = azurerm_subnet.app.id
}
```

## Entrar

```bash
az aks get-credentials --resource-group rg-loja-prod --name aks-loja-prod
kubectl get nodes
```

Deu `Forbidden`? Ter **Owner** na assinatura não basta. Falta o papel **Azure Kubernetes Service RBAC Cluster Admin**, ou um menor, no cluster.

> [!atencao] O grupo de recursos misterioso
>
> O AKS cria um grupo `MC_rg-loja-prod_...` com as VMs e os discos. **Não mexa nele à mão**: o AKS desfaz a mudança, ou o cluster quebra e sai do suporte.

> [!dominio]
>
> O modelo **Free** não tem SLA e é recomendado para menos de dez nós. O **Premium** traz o **LTS**: dois anos de suporte por versão, útil para quem não consegue atualizar três vezes ao ano.
