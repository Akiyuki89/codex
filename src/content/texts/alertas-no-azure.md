> [!definicao]
>
> Um **alerta** vigia uma condição e, quando ela acontece, chama um **action group**: e-mail, SMS, chamada, webhook ou uma automação.

> [!analogia] Detector de fumaça
>
> Se ele apita a cada **torrada**, alguém tira a pilha. No dia do incêndio, está sem pilha. Um bom detector apita **pouco**, e todo mundo corre.

```animacao
detector-de-fumaca
```

## Tipos

| Tipo | Olha | Exemplo |
| --- | --- | --- |
| **Métrica** | Um número | CPU acima de 85% por 10 minutos |
| **Métrica dinâmica** | O que é **fora do comum** | Tráfego estranho para uma terça-feira |
| **Consulta de log** | O resultado de um KQL | Mais de 2% de erros |
| **Atividade** | Alguém mexeu no Azure | Um NSG foi apagado |
| **[Service Health](/conceitos/azure-service-health)** | O próprio Azure | Falha na região |

## Quem é chamado, e quando

```hcl alertas.tf
resource "azurerm_monitor_action_group" "plantao" {
  name                = "ag-plantao"
  resource_group_name = azurerm_resource_group.loja.name
  short_name          = "plantao"

  email_receiver {
    name                    = "time"
    email_address           = "plantao@loja.example"
    use_common_alert_schema = true
  }

  sms_receiver {
    name         = "celular"
    country_code = "55"
    phone_number = "11999990000"
  }
}

# mais de 2% das requisições falhando, em 2 de 3 medições
resource "azurerm_monitor_scheduled_query_rules_alert_v2" "erros" {
  name                    = "erros-na-loja"
  resource_group_name     = azurerm_resource_group.loja.name
  location                = azurerm_resource_group.loja.location
  scopes                  = [azurerm_log_analytics_workspace.loja.id]
  description             = "Clientes recebendo erro. Passo a passo: https://wiki.loja.example/erros"
  severity                = 1
  evaluation_frequency    = "PT5M"
  window_duration         = "PT5M"
  auto_mitigation_enabled = true

  criteria {
    query                   = <<-KQL
      AppRequests
      | summarize total = count(), falhas = countif(Success == false)
      | where total > 50
      | extend taxa = 100.0 * falhas / total
      | project taxa
    KQL
    metric_measure_column   = "taxa"
    time_aggregation_method = "Maximum"
    operator                = "GreaterThan"
    threshold               = 2

    failing_periods {
      number_of_evaluation_periods             = 3
      minimum_failing_periods_to_trigger_alert = 2
    }
  }

  action {
    action_groups = [azurerm_monitor_action_group.plantao.id]
  }
}
```

O `total > 50` evita que **uma** falha entre três pedidos, de madrugada, acorde alguém.

## Severidade com significado

| Severidade | Quer dizer | Chama |
| --- | --- | --- |
| 0 e 1 | Cliente sentindo agora | Telefone, a qualquer hora |
| 2 | Vai doer em horas | Canal do time, no expediente |
| 3 e 4 | Bom saber | Painel, sem notificação |

> [!sim] Alerte o sintoma
>
> *"CPU a 90%"* pode ser só uma máquina bem usada. *"Clientes esperando 4 segundos"* é problema sempre. Comece pelos sintomas: erros, lentidão e filas paradas.

> [!atencao] Alerta que nunca foi testado
>
> O e-mail caiu no spam, o número era do funcionário que saiu. Use o botão **Test action group** e, uma vez por mês, provoque um alerta de verdade.

## Silenciar na manutenção

Uma **alert processing rule** cala as notificações em uma janela, sem desligar as regras. Assim, ninguém esquece de ligar de novo.
