> [!definicao]
>
> Um **app registration** descreve um aplicativo para o Entra ID. O **service principal** é a presença dele em um tenant: é **ele** que recebe permissões.

> [!analogia] Molde e bonecos
>
> O **app registration** é o molde. O **service principal** é o boneco feito com ele. Um programa vendido para 50 empresas tem **um molde** e 50 bonecos, um em cada empresa, cada qual com as permissões que aquela empresa deu.

## Precisa mesmo de um?

```ramos
Onde o programa roda?
Dentro do Azure -> Managed identity, sem senha
No GitHub, no GitLab ou em outro Kubernetes -> Service principal com federação, sem senha
Em um lugar que não sabe federar -> Service principal com certificado
Em último caso -> Client secret, com validade curta
```

## Criar

```hcl app.tf
resource "azuread_application" "relatorios" {
  display_name = "app-relatorios"
}

resource "azuread_service_principal" "relatorios" {
  client_id = azuread_application.relatorios.client_id
}

# a permissão vai para o service principal
resource "azurerm_role_assignment" "relatorios" {
  scope                = azurerm_resource_group.dados.id
  role_definition_name = "Reader"
  principal_id         = azuread_service_principal.relatorios.object_id
  principal_type       = "ServicePrincipal"
}
```

## Os três IDs que todo mundo troca

| ID | De quem | Usado em |
| --- | --- | --- |
| **Client ID** (application ID) | Do molde, igual em todo lugar | No login do programa |
| **Object ID do service principal** | Do boneco, neste tenant | **Na permissão** |
| **Object ID do aplicativo** | Da ficha | Ao editar a ficha |

> [!atencao] Principal not found
>
> Se a permissão falha dizendo que o principal não existe, quase sempre foi usado o **object ID da ficha** no lugar do **object ID do service principal**. O outro motivo é pressa: o Entra ID leva alguns segundos para espalhar um cadastro novo.

> [!nao] O segredo que ninguém lembra
>
> Um client secret criado com validade de dois anos vence em um domingo, com o sistema inteiro junto. E, enquanto isso, está em um `.env`, no histórico do chat e no notebook de quem saiu. Troque por [federação](/conceitos/workload-identity-federation).
