> [!definicao]
>
> O **Azure Service Health** mostra os problemas, as manutenções e os avisos do Azure **que afetam os seus recursos**, não os do mundo todo.

> [!analogia] O aviso no elevador
>
> O jornal conta que faltou água na cidade. O **aviso no elevador** conta que vai faltar água **no seu prédio**, terça, das 14h às 16h. O segundo é o que muda o seu dia.

## Três telas parecidas

| Tela | Responde |
| --- | --- |
| **Azure Status** (página pública) | Há um incidente grande no mundo? |
| **Service Health** | Algo afeta **as minhas assinaturas e regiões**? |
| **Resource Health** | **Este recurso** está bem? |

## Os quatro tipos de aviso

- **Service issues:** está quebrado agora.
- **Planned maintenance:** haverá manutenção, com data.
- **Health advisories:** você precisa agir, por exemplo porque um serviço será **aposentado**.
- **Security advisories:** falha de segurança que afeta você.

> [!atencao] Os avisos de aposentadoria
>
> O Azure desliga produtos com data marcada, e em 2026 a lista estava cheia: o Application Gateway v1 parou em abril, e o Azure Cache for Redis para em 2028. Quem não lê o aviso descobre pela interrupção.

## Alerta por código

```hcl service-health.tf
resource "azurerm_monitor_action_group" "plantao" {
  name                = "ag-plantao"
  resource_group_name = azurerm_resource_group.loja.name
  short_name          = "plantao"

  email_receiver {
    name          = "time"
    email_address = "plantao@loja.example"
  }
}

data "azurerm_subscription" "atual" {}

resource "azurerm_monitor_activity_log_alert" "saude" {
  name                = "alerta-service-health"
  resource_group_name = azurerm_resource_group.loja.name
  location            = "global"
  scopes              = [data.azurerm_subscription.atual.id]
  description         = "Incidentes, manutenções e aposentadorias que afetam a loja."

  criteria {
    category = "ServiceHealth"

    service_health {
      events    = ["Incident", "Maintenance", "ActionRequired", "Security"]
      locations = ["Brazil South", "Global"]
    }
  }

  action {
    action_group_id = azurerm_monitor_action_group.plantao.id
  }
}
```

> [!sim] Inclua Global nas regiões
>
> Serviços como Front Door, DNS e Entra ID não moram em uma região. Um alerta só para `Brazil South` fica mudo quando **eles** caem.
