> [!definicao]
>
> O **Microsoft Cost Management** mostra quanto você gasta no Azure, por serviço, por recurso e por etiqueta, e avisa quando passa do combinado.

> [!analogia] Conta do bar
>
> Uma conta só, no fim da noite, com quarenta itens. *Quem pediu o camarão?* Se cada um tivesse a sua **comanda**, ninguém brigaria. As [tags](/conceitos/tags-e-locks-no-azure) são as comandas.

```animacao
comanda-de-cada-um
```

## Quatro formas de cobrar

| Você paga por | Exemplo | Armadilha |
| --- | --- | --- |
| **Tempo ligado** | VM, firewall, gateway | Parado também cobra |
| **Uso** | Functions, Blob | Um laço infinito |
| **Quantidade guardada** | Storage, logs | Só cresce |
| **Tráfego** | Saída para a internet, entre regiões | Ninguém lembra |

## O primeiro dia

```hcl orcamento.tf
data "azurerm_subscription" "atual" {}

resource "azurerm_consumption_budget_subscription" "mensal" {
  name            = "mensal"
  subscription_id = data.azurerm_subscription.atual.id
  amount          = 1000
  time_grain      = "Monthly"

  time_period {
    start_date = "2027-01-01T00:00:00Z"
  }

  notification {
    operator       = "GreaterThan"
    threshold      = 80
    threshold_type = "Actual"
    contact_emails = ["time@loja.example"]
  }

  notification {
    operator       = "GreaterThan"
    threshold      = 100
    threshold_type = "Forecasted" # vai estourar, no ritmo atual
    contact_emails = ["time@loja.example"]
  }
}

resource "azurerm_cost_anomaly_alert" "estranho" {
  name            = "gasto-estranho"
  display_name    = "Gasto fora do comum"
  email_subject   = "Gasto fora do comum no Azure"
  email_addresses = ["time@loja.example"]
}
```

> [!nao] Orçamento não é disjuntor
>
> Ele **avisa**. As VMs continuam ligadas e cobrando. E o aviso atrasa: os custos aparecem em **8 a 24 horas**. Para cortar de verdade, ligue o alerta a uma automação que desligue o ambiente de **testes**, nunca o de produção.

## Ler a conta

Em **Cost analysis**, faça sempre as mesmas perguntas:

```fluxo
Qual serviço mais pesa?
O que subiu desde o mês passado?
Dentro dele, qual recurso?
De quem é? (tag)
Foi crescimento ou desperdício?
```

## Estimar antes

A **calculadora de preços** do Azure faz a estimativa sem precisar de conta. Escolha a **região certa**: a Brazil South costuma ser uma das mais caras. E some o que todo mundo esquece: discos, IPs, logs, saída de dados e backup.

> [!sim] O número que importa
>
> *"Gastamos 8 mil"* não diz nada. *"Cada pedido custa 4 centavos"* diz. Se a conta sobe **e** o custo por pedido cai, está tudo ótimo.

## FinOps em uma frase

Quem **decide** a arquitetura vê o custo dela, toda semana, e tem tempo para melhorar.
