> [!definicao]
>
> O **Microsoft Sentinel** é um **SIEM**: junta registros de segurança de todos os sistemas, procura padrões suspeitos e abre **incidentes** para investigar.

> [!analogia] Sala de câmeras
>
> Um login de madrugada não é nada. Uma porta aberta não é nada. Uma cópia grande de arquivos não é nada. **Os três, da mesma pessoa, em dez minutos**, é uma história. Só quem vê todas as câmeras juntas percebe.

```animacao
sala-de-cameras
```

## As peças

| Peça | Faz |
| --- | --- |
| **Data connector** | Traz os registros |
| **Analytics rule** | Procura o padrão |
| **Incident** | Junta os alertas de um mesmo caso |
| **Playbook** | Responde sozinho, com [Logic Apps](/conceitos/azure-logic-apps) |
| **Hunting** | Você procura o que nenhuma regra pegou |

O trabalho do dia a dia acontece no **portal do Microsoft Defender**, junto com os outros alertas.

## Ligar e criar uma regra

```hcl sentinel.tf
resource "azurerm_sentinel_log_analytics_workspace_onboarding" "seg" {
  workspace_id = azurerm_log_analytics_workspace.loja.id
}

resource "azurerm_sentinel_alert_rule_scheduled" "admin_novo" {
  name                       = "papel-poderoso-concedido"
  display_name               = "Alguém recebeu um papel poderoso"
  log_analytics_workspace_id = azurerm_sentinel_log_analytics_workspace_onboarding.seg.workspace_id
  severity                   = "Medium"
  tactics                    = ["PrivilegeEscalation", "Persistence"]
  query_frequency            = "PT15M"
  query_period               = "PT30M"
  query                      = file("${path.module}/papel-poderoso.kql")

  entity_mapping {
    entity_type = "Account"

    field_mapping {
      identifier  = "FullName"
      column_name = "Quem"
    }
  }
}
```

```kql papel-poderoso.kql
AuditLogs
| where OperationName has "Add member to role"
| extend Quem = tostring(InitiatedBy.user.userPrincipalName)
| mv-expand Alvo = TargetResources
| extend Papel = tostring(Alvo.modifiedProperties[1].newValue)
| where Papel has_any ("Global Administrator", "Privileged Role Administrator", "Application Administrator")
| project TimeGenerated, Quem, Recebeu = tostring(Alvo.userPrincipalName), Papel
```

> [!atencao] Quinhentos alertas por dia
>
> Ninguém investiga quinhentos. O time passa a fechar sem olhar, e o verdadeiro passa junto. Uma regra que só dá alarme falso deve ser **ajustada ou apagada**. Dez regras boas valem mais que trezentas do pacote.

## O que mandar para lá

| Registro | Vale a pena? |
| --- | --- |
| Logins e auditoria do Entra ID | **Sempre** |
| Atividade do Azure | Sempre, e é gratuito |
| Alertas do Defender | Sempre |
| [Flow logs](/conceitos/vnet-flow-logs) e firewall | Sim, no plano barato |
| Log de aplicação linha a linha | Quase nunca |

Na Brazil South (dez. 2026), cada GB analisado custa perto de **US$ 8,60**. O volume que só serve para investigar depois pode ir para o **data lake** do Sentinel, bem mais barato.
