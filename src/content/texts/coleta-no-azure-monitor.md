> [!definicao]
>
> A **coleta** define quais dados vão para o Azure Monitor. Em recursos do Azure, ela é uma configuração. Em máquinas, é um **agente** que segue uma **regra** (*Data Collection Rule*, DCR).

> [!analogia] Leitura do relógio
>
> A companhia de luz vê o consumo **do prédio**, na rua. Para saber quanto gasta a sua geladeira, alguém precisa pôr um medidor **dentro de casa**. O Azure vê a CPU de fora. **Memória e disco**, só de dentro.

```animacao
medidor-dentro-de-casa
```

## Três caminhos

| Origem | Caminho |
| --- | --- |
| Key Vault, SQL, AKS, Front Door | **Diagnostic settings** |
| VMs, no Azure ou fora dele | **Azure Monitor Agent** com uma DCR |
| O seu código | [Application Insights](/conceitos/application-insights), com OpenTelemetry |

## A regra de coleta

```hcl coleta.tf
resource "azurerm_monitor_data_collection_rule" "linux" {
  name                = "dcr-linux"
  resource_group_name = azurerm_resource_group.loja.name
  location            = azurerm_resource_group.loja.location
  kind                = "Linux"

  data_sources {
    performance_counter {
      name                          = "basico"
      streams                       = ["Microsoft-Perf"]
      sampling_frequency_in_seconds = 60
      counter_specifiers = [
        "Memory(*)\\% Used Memory",
        "Logical Disk(*)\\% Used Space",
      ]
    }

    syslog {
      name           = "syslog"
      streams        = ["Microsoft-Syslog"]
      facility_names = ["auth", "authpriv", "daemon"]
      log_levels     = ["Warning", "Error", "Critical", "Alert", "Emergency"]
    }
  }

  destinations {
    log_analytics {
      name                  = "logs"
      workspace_resource_id = azurerm_log_analytics_workspace.loja.id
    }
  }

  data_flow {
    streams      = ["Microsoft-Perf"]
    destinations = ["logs"]
  }

  # joga fora o ruído antes de gravar (e de pagar)
  data_flow {
    streams       = ["Microsoft-Syslog"]
    destinations  = ["logs"]
    transform_kql = "source | where ProcessName != 'systemd-resolved'"
  }
}

resource "azurerm_virtual_machine_extension" "ama" {
  name                       = "AzureMonitorLinuxAgent"
  virtual_machine_id         = azurerm_linux_virtual_machine.relatorios.id
  publisher                  = "Microsoft.Azure.Monitor"
  type                       = "AzureMonitorLinuxAgent"
  type_handler_version       = "1.0"
  auto_upgrade_minor_version = true
  automatic_upgrade_enabled  = true
}

resource "azurerm_monitor_data_collection_rule_association" "relatorios" {
  name                    = "linux"
  target_resource_id      = azurerm_linux_virtual_machine.relatorios.id
  data_collection_rule_id = azurerm_monitor_data_collection_rule.linux.id
}
```

São **três** peças: o agente, a regra e a **associação** entre eles. A mesma regra serve a cem máquinas.

## Chegou?

```kql chegou.kql
Heartbeat
| summarize ultimo = max(TimeGenerated) by Computer
| extend minutos = datetime_diff("minute", now(), ultimo)
| order by minutos desc
```

Máquina que não aparece: a [identidade gerenciada](/conceitos/managed-identities) está ligada? O agente usa a dela para enviar. A rede deixa sair para `*.ingest.monitor.azure.com`?

> [!atencao] O agente antigo morreu
>
> Tutoriais com **MMA**, **OMS agent** ou *Log Analytics agent* falam de um produto desligado em **agosto de 2024**. O atual é o **Azure Monitor Agent**.
