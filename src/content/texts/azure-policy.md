> [!definicao]
>
> O **Azure Policy** confere se os recursos seguem as regras da empresa. Cada regra pode **avisar**, **impedir** ou **corrigir** o que está fora.

> [!analogia] Fiscal da obra
>
> O [RBAC](/conceitos/azure-rbac) é a lista de quem pode entrar na obra. O **Policy** é o fiscal: não importa se você é o engenheiro-chefe, **janela sem grade no 10º andar não passa**.

```animacao
fiscal-da-obra
```

## O que a regra faz

| Efeito | Comportamento | Use para |
| --- | --- | --- |
| `audit` | Deixa passar e **anota** | Descobrir o tamanho do problema |
| `deny` | **Recusa** o pedido | O que não pode existir |
| `modify` | Ajusta o pedido, como somar uma tag | Tags e pequenas opções |
| `deployIfNotExists` | Cria o que falta **ao lado** | Ligar logs, backup, agente |
| `denyAction` | Impede uma ação, como apagar | Proteger recursos |

## Usar uma regra pronta

Já existem centenas. Esta permite recursos só em algumas regiões:

```hcl regioes.tf
data "azurerm_policy_definition" "regioes" {
  display_name = "Allowed locations"
}

data "azurerm_subscription" "atual" {}

resource "azurerm_subscription_policy_assignment" "regioes" {
  name                 = "regioes-permitidas"
  display_name         = "Só Brasil"
  subscription_id      = data.azurerm_subscription.atual.id
  policy_definition_id = data.azurerm_policy_definition.regioes.id

  parameters = jsonencode({
    listOfAllowedLocations = { value = ["brazilsouth", "brazilsoutheast"] }
  })

  non_compliance_message {
    content = "Dados da loja ficam no Brasil. Dúvidas: canal #plataforma."
  }
}
```

> [!sim] Escreva a mensagem
>
> Sem `non_compliance_message`, a pessoa recebe um erro com um ID gigante. Com ela, descobre **por quê** e **com quem falar**. É a diferença entre governança e obstáculo.

## Escrever a sua

A regra é um `se` e um `então`:

```hcl sem-acesso-publico.tf
resource "azurerm_policy_definition" "storage_privado" {
  name         = "storage-sem-acesso-publico"
  display_name = "Storage não pode ter blob público"
  policy_type  = "Custom"
  mode         = "Indexed"

  policy_rule = jsonencode({
    if = {
      allOf = [
        { field = "type", equals = "Microsoft.Storage/storageAccounts" },
        { field = "Microsoft.Storage/storageAccounts/allowBlobPublicAccess", notEquals = false },
      ]
    }
    then = { effect = "deny" }
  })
}
```

## Consertar o que já existe

`deny` só vale para pedidos **novos**: o que já estava errado continua, marcado como não conforme. Para `modify` e `deployIfNotExists`, uma **remediation task** aplica a correção ao passado. Ela age com uma identidade gerenciada, que precisa da permissão certa.

```bash
az policy state summarize --query "policyAssignments[].{regra:policyAssignmentId, fora:results.nonCompliantResources}" --output table
```

## Um caminho sem trauma

```fluxo
audit por duas semanas
Consertar o que apareceu
Avisar os times
deny
```

> [!dominio]
>
> A ordem de avaliação importa: `append` e `modify` rodam **antes** do `deny`. Assim, uma regra pode **consertar** o pedido a tempo de ele passar em outra. E uma *exemption* registra uma exceção com motivo e validade, o que é muito melhor que desligar a regra para todos.

> [!nao] Deny na sexta-feira
>
> Ligar `deny` sem passar por `audit` descobre, em produção, que o pipeline de todo mundo criava recursos fora da regra. Às 18h.
