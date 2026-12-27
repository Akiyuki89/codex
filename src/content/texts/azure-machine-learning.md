> [!definicao]
>
> O **Azure Machine Learning** é o serviço para **treinar**, versionar e publicar modelos de aprendizado de máquina: previsão de demanda, risco, recomendação.

> [!analogia] Caderno de receitas do confeiteiro
>
> O bolo de terça ficou perfeito. Quanto de fermento? Qual forno? Sem anotar, **nunca mais**. Aqui, cada tentativa guarda ingredientes, medidas e o resultado.

```animacao
caderno-do-confeiteiro
```

## Preciso dele?

```ramos
O que você quer?
Conversar, resumir, classificar texto -> Foundry, com modelo pronto
Prever vendas ou fraude com os meus dados -> Azure Machine Learning
Já vivo no Databricks -> MLflow, lá mesmo
Uma regra resolve -> Um if
```

## Criar

```hcl ml.tf
resource "azurerm_machine_learning_workspace" "loja" {
  name                          = "mlw-loja"
  resource_group_name           = azurerm_resource_group.loja.name
  location                      = azurerm_resource_group.loja.location
  application_insights_id       = azurerm_application_insights.loja.id
  key_vault_id                  = azurerm_key_vault.loja.id
  storage_account_id            = azurerm_storage_account.loja.id
  public_network_access_enabled = false

  identity {
    type = "SystemAssigned"
  }

  managed_network {
    isolation_mode = "AllowInternetOutbound"
  }
}

resource "azurerm_machine_learning_compute_cluster" "treino" {
  name                          = "treino"
  location                      = azurerm_resource_group.loja.location
  machine_learning_workspace_id = azurerm_machine_learning_workspace.loja.id
  vm_priority                   = "LowPriority"
  vm_size                       = "Standard_DS3_v2"

  scale_settings {
    min_node_count                       = 0
    max_node_count                       = 4
    scale_down_nodes_after_idle_duration = "PT5M"
  }
}
```

`min_node_count = 0`: sem treino, sem máquina e sem conta.

## Do dado ao modelo no ar

```fluxo
Separar dados de treino e de teste
Treinar, anotando tudo com MLflow
Comparar com o jeito atual, e não só com zero
Registrar o modelo vencedor
Publicar com 10% do tráfego
Acompanhar e treinar de novo
```

| Publicar | Para |
| --- | --- |
| ***Online endpoint*** | Resposta na hora |
| ***Batch endpoint*** | Um milhão de linhas, à noite |

> [!atencao] A nota que engana
>
> Um modelo de fraude acerta 99,9% dizendo sempre *"não é fraude"*, porque só uma em mil é. Olhe quantas fraudes **ele pega** e quantos clientes bons **ele incomoda**.

> [!atencao] Prompt flow vai acabar
>
> O *Prompt flow* sai do ar em **20 de abril de 2027**. Para aplicações novas com modelos de linguagem, a Microsoft indica o *Agent Framework* e o [Foundry](/conceitos/microsoft-foundry).
