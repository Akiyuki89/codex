> [!definicao]
>
> O **Azure Monitor** reúne **métricas** e **logs** de tudo o que roda no Azure, para você ver painéis, fazer perguntas e receber alertas.

> [!analogia] Painel e caixa-preta
>
> O **painel** do carro mostra velocidade e temperatura **agora** (*métricas*). A **caixa-preta** guarda o que aconteceu, segundo a segundo (*logs*). Um avisa que algo está errado. A outra conta **por quê**.

```animacao
painel-e-caixa-preta
```

## As duas metades

| | Métricas | Logs |
| --- | --- | --- |
| São | Números ao longo do tempo | Registros com detalhes |
| Exemplo | CPU em 82% | *"pedido 991 falhou: estoque vazio"* |
| Chegam em | Menos de um minuto | Alguns minutos |
| Guardadas por | 93 dias, sem custo | O que você definir e pagar |
| Pergunta com | Gráfico ou PromQL | [KQL](/conceitos/kql) |

## Onde cada coisa mora

```arvore
azure-monitor/
├── metricas-da-plataforma/ # de graça, já ligadas
├── log-analytics-workspace/ # os logs, em tabelas
│   ├── AppRequests
│   └── AzureActivity
├── azure-monitor-workspace/ # métricas do Prometheus
└── application-insights/ # a visão da aplicação
```

> [!atencao] Nomes que confundem
>
> **Log Analytics workspace** guarda **logs**. **Azure Monitor workspace** guarda **métricas do Prometheus**. São recursos diferentes, com nomes quase iguais.

## Criar

```hcl monitor.tf
resource "azurerm_log_analytics_workspace" "loja" {
  name                         = "log-loja-prod"
  resource_group_name          = azurerm_resource_group.loja.name
  location                     = azurerm_resource_group.loja.location
  sku                          = "PerGB2018"
  retention_in_days            = 30
  daily_quota_gb               = 10 # um freio, e não um plano
  local_authentication_enabled = false
}
```

E ligue os logs de cada recurso:

```hcl diagnostico.tf
resource "azurerm_monitor_diagnostic_setting" "cofre" {
  name                       = "para-log-analytics"
  target_resource_id         = azurerm_key_vault.loja.id
  log_analytics_workspace_id = azurerm_log_analytics_workspace.loja.id

  enabled_log {
    category_group = "audit"
  }
}
```

> [!atencao] Ninguém ligou
>
> O cofre foi lido às 3h, e você quer saber por quem. **Se a configuração de diagnóstico não existia, o registro não existe.** Faça uma [Azure Policy](/conceitos/azure-policy) que ligue sozinha em todo recurso novo.

## Um workspace ou vários?

```ramos
Precisa mesmo separar?
Um time, um ambiente -> Um só
Produção e testes -> Dois
Time de segurança com acesso próprio -> Um para eles
Dados que não podem sair do país -> Um por região
```

Ter poucos facilita **cruzar** informações, e a permissão pode ser dada por recurso.

## Ver

| Ferramenta | Para |
| --- | --- |
| **Workbooks** | Relatórios interativos no portal |
| **Painéis com Grafana** no portal | Gráficos do Prometheus, sem custo extra |
| **Azure Managed Grafana** | Um Grafana completo, com outras fontes |
