> [!definicao]
>
> O **autoscale** aumenta ou diminui o número de instâncias seguindo regras: *"passou de 70% de CPU por 5 minutos? mais uma"*.

> [!analogia] Caixas do supermercado
>
> A fila cresceu? Abre mais um caixa. Esvaziou? Fecha. Mas ninguém abre e fecha **a cada cliente**, e, na véspera de Natal, os caixas extras são abertos **antes** da fila.

```animacao
caixas-do-mercado-azure
```

## As regras

```hcl autoscale.tf
resource "azurerm_monitor_autoscale_setting" "web" {
  name                = "as-web"
  resource_group_name = azurerm_resource_group.loja.name
  location            = azurerm_resource_group.loja.location
  target_resource_id  = azurerm_orchestrated_virtual_machine_scale_set.web.id

  profile {
    name = "normal"

    capacity {
      minimum = 3
      default = 3
      maximum = 12
    }

    rule {
      metric_trigger {
        metric_name        = "Percentage CPU"
        metric_resource_id = azurerm_orchestrated_virtual_machine_scale_set.web.id
        time_grain         = "PT1M"
        statistic          = "Average"
        time_window        = "PT5M"
        time_aggregation   = "Average"
        operator           = "GreaterThan"
        threshold          = 70
      }

      scale_action {
        direction = "Increase"
        type      = "ChangeCount"
        value     = 2
        cooldown  = "PT5M"
      }
    }

    rule {
      metric_trigger {
        metric_name        = "Percentage CPU"
        metric_resource_id = azurerm_orchestrated_virtual_machine_scale_set.web.id
        time_grain         = "PT1M"
        statistic          = "Average"
        time_window        = "PT10M"
        time_aggregation   = "Average"
        operator           = "LessThan"
        threshold          = 30
      }

      scale_action {
        direction = "Decrease"
        type      = "ChangeCount"
        value     = 1
        cooldown  = "PT10M"
      }
    }
  }
}
```

Suba **rápido** (de 2 em 2) e desça **devagar** (de 1 em 1).

## Por que a folga importa

Com 3 máquinas a 70%, o trabalho total é 210. Com 4, dá 52% em cada. Se a regra de descer fosse *"abaixo de 60%"*, ela removeria a máquina que acabou de entrar: 3 máquinas, 70%, sobe de novo... Esse vaivém se chama ***flapping***.

> [!dominio]
>
> O Azure faz essa conta antes de descer: se remover a instância faria a métrica passar do limite de subir, ele **não desce**. Por isso às vezes a regra parece ignorada. Não é defeito: é a proteção contra o vaivém.

## Pico com hora marcada

Reagir leva minutos: 5 de medição, mais o tempo de a VM ligar. Para a Black Friday às 20h, crie outro `profile` com uma **agenda**, e um mínimo maior a partir das 19h. O **predictive autoscale** aprende o padrão da semana e se antecipa, no caso de scale sets.

| Métrica | Boa quando |
| --- | --- |
| CPU | O trabalho é cálculo |
| Tamanho da fila | O trabalho vem do [Service Bus](/conceitos/azure-service-bus) |
| Requisições por instância | É uma API, e você sabe quanto cada uma aguenta |
| Memória | Quase nunca: muita linguagem não a devolve |

> [!atencao] Escalar a aplicação e afogar o banco
>
> Cada instância nova abre conexões. Com 12 instâncias de 50, são 600 conexões. O banco aguenta? O **máximo** do autoscale deve respeitar o elo mais fraco.
