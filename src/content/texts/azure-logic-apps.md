> [!definicao]
>
> O **Azure Logic Apps** monta **fluxos automáticos** com blocos: *quando chegar um e-mail com anexo, salve no Storage, extraia os dados e avise no Teams*.

> [!analogia] Blocos de montar
>
> Alguém já fabricou a peça *"Outlook"*, a *"SAP"* e a *"aprovação"*. Você **encaixa**. Se precisar de uma peça que não existe, faz uma em [Functions](/conceitos/azure-functions) e encaixa também.

```animacao
blocos-de-montar
```

## Consumption ou Standard

| | Consumption | Standard |
| --- | --- | --- |
| Paga | Por ação executada | O plano, por hora |
| Fluxos por recurso | 1 | Vários |
| Rede privada | Não | Sim |
| Rodar na sua máquina para testar | Não | Sim, no VS Code |
| Bom para | Poucas execuções | Volume, rede fechada |

## Um fluxo em código

```hcl logic.tf
resource "azurerm_logic_app_workflow" "avisos" {
  name                = "logic-avisos"
  resource_group_name = azurerm_resource_group.loja.name
  location            = azurerm_resource_group.loja.location
}

resource "azurerm_logic_app_trigger_recurrence" "manha" {
  name         = "toda-manha"
  logic_app_id = azurerm_logic_app_workflow.avisos.id
  frequency    = "Day"
  interval     = 1
  time_zone    = "E. South America Standard Time"

  schedule {
    at_these_hours   = [8]
    at_these_minutes = [0]
  }
}

resource "azurerm_logic_app_action_http" "resumo" {
  name         = "pedir-resumo"
  logic_app_id = azurerm_logic_app_workflow.avisos.id
  method       = "GET"
  uri          = "https://api.loja.example/relatorios/ontem"
}
```

Para fluxos maiores, desenhe no portal ou no VS Code, exporte a definição em JSON e guarde-a no repositório.

## Logic Apps, Durable Functions ou Power Automate

| Quem monta e o quê | Use |
| --- | --- |
| Integração entre sistemas, com conectores | **Logic Apps** |
| Processo com muita lógica, feito por quem programa | [Durable Functions](/conceitos/durable-functions) |
| Pessoa de negócio automatizando o próprio trabalho | **Power Automate** |

> [!atencao] Fluxo que cobra parado
>
> No Consumption, um gatilho que verifica *"chegou algo?"* a cada 10 segundos paga **cada verificação**: são 8.640 por dia. Prefira gatilhos que **avisam** ou aumente o intervalo.

> [!nao] O fluxo de 80 blocos
>
> Quando o desenho não cabe na tela e tem condições dentro de condições, virou programa, sem os testes de um programa. Mova a lógica para código e deixe no fluxo só as **conexões**.
