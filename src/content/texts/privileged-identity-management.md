> [!definicao]
>
> O **Privileged Identity Management** (PIM) transforma permissões poderosas em algo **temporário**: em vez de *ter* o papel, a pessoa é **elegível** a ele e o **ativa** quando precisa.

> [!analogia] A chave do cofre no balcão
>
> No banco, o gerente não leva a chave do cofre para casa. Ela fica guardada. Quando precisa, ele **pede, assina, usa e devolve**. Se o gerente for assaltado na rua, não há chave no bolso.

```animacao
chave-no-balcao
```

## Permanente ou elegível

| | Permanente | Elegível (PIM) |
| --- | --- | --- |
| Tem o poder | O tempo todo | Por 1 a 8 horas, por exemplo |
| Conta invadida à noite | **Desastre** | O invasor encontra um usuário comum |
| Registro | "É Owner desde 2023" | "Ativou às 14h, para o chamado 4512" |

## Configurar

```hcl pim.tf
data "azurerm_role_definition" "contributor" {
  name  = "Contributor"
  scope = azurerm_resource_group.loja.id
}

# o que é exigido na hora de ativar
resource "azurerm_role_management_policy" "contributor" {
  scope              = azurerm_resource_group.loja.id
  role_definition_id = data.azurerm_role_definition.contributor.id

  activation_rules {
    maximum_duration                   = "PT4H"
    require_justification              = true
    require_multifactor_authentication = true
  }
}

# quem pode ativar
resource "azurerm_pim_eligible_role_assignment" "plataforma" {
  scope              = azurerm_resource_group.loja.id
  role_definition_id = data.azurerm_role_definition.contributor.id
  principal_id       = azuread_group.plataforma.object_id
  justification      = "Plantão do time de plataforma"

  schedule {
    expiration {
      duration_days = 180
    }
  }
}
```

No dia a dia, a pessoa abre o Portal → **Privileged Identity Management** → **My roles** → **Activate**, escreve o motivo e trabalha.

## Revisão de acesso

Permissões se acumulam: a pessoa muda de time e leva as antigas junto. A **access review** pergunta ao responsável, a cada três meses: *"a Bia ainda precisa disto?"* Sem resposta, o acesso pode ser removido sozinho.

> [!sim] Comece por poucos papéis
>
> **Global Administrator**, **Owner** e **User Access Administrator**. São os que transformam uma conta invadida em uma empresa invadida.

> [!atencao] Emergência não espera aprovação
>
> Se o único aprovador está de férias e a loja caiu às 2h, o processo virou parte do incidente. Tenha **vários** aprovadores, ou deixe o plantão ativar com justificativa e revise depois.
