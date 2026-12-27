> [!definicao]
>
> Os **virtual network flow logs** registram cada conversa da rede: origem, destino, porta, volume e se foi **permitida ou negada**.

> [!analogia] O livro de visitas
>
> A portaria anota *quem entrou, a que horas e para qual casa foi*. Não anota **o que conversaram**. No dia seguinte ao furto, é o primeiro lugar que a polícia olha.

> [!atencao] Não crie flow log de NSG
>
> Os antigos **NSG flow logs** não aceitam novos cadastros e param em **30 de setembro de 2027**. A versão atual é por **VNet**: cobre mais tráfego e não depende de ter NSG em todo canto.

## Ligar

```hcl flow-logs.tf
data "azurerm_network_watcher" "brasil" {
  name                = "NetworkWatcher_brazilsouth"
  resource_group_name = "NetworkWatcherRG"
}

resource "azurerm_network_watcher_flow_log" "loja" {
  name                 = "fl-vnet-loja"
  network_watcher_name = data.azurerm_network_watcher.brasil.name
  resource_group_name  = data.azurerm_network_watcher.brasil.resource_group_name
  target_resource_id   = azurerm_virtual_network.loja.id
  storage_account_id   = azurerm_storage_account.loja.id
  enabled              = true

  retention_policy {
    enabled = true
    days    = 14
  }

  traffic_analytics {
    enabled               = true
    workspace_id          = azurerm_log_analytics_workspace.loja.workspace_id
    workspace_region      = azurerm_log_analytics_workspace.loja.location
    workspace_resource_id = azurerm_log_analytics_workspace.loja.id
    interval_in_minutes   = 60
  }
}
```

O `NetworkWatcherRG` é criado sozinho pelo Azure quando a primeira VNet da região nasce.

## Perguntar

Com o Traffic Analytics, os registros viram tabela. Quem está sendo barrado?

```kql barrados.kql
NTANetAnalytics
| where TimeGenerated > ago(1h)
| where FlowStatus startswith "D" // negado
| summarize tentativas = count() by SrcIp, DestIp, DestPort
| top 20 by tentativas
```

| Pergunta | O que procurar |
| --- | --- |
| Alguém varreu a rede? | Um IP tentando **muitas portas** |
| Dados estão saindo? | Volume alto para um destino desconhecido |
| Posso apagar esta regra? | Nenhum tráfego nela em 30 dias |

> [!sim] Ligue antes de precisar
>
> Flow log não conta o passado. No dia do incidente, ou ele já estava ligado, ou a pergunta *"desde quando?"* fica sem resposta.
