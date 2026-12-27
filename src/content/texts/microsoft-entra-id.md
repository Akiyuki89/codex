> [!definicao]
>
> O **Microsoft Entra ID**, antigo Azure Active Directory, é o serviço de **identidade** da Microsoft. Ele guarda usuários, grupos e aplicativos, e confere quem está entrando.

> [!analogia] A portaria do prédio
>
> O porteiro confere o **documento** e entrega um **crachá** com validade. Ele não decide se você pode abrir a sala do cofre: cada porta lê o crachá e decide.
>
> Entra ID é o porteiro. O [RBAC](/conceitos/azure-rbac) é a fechadura de cada porta.

```animacao
cracha-com-validade
```

## Quem pode ter crachá

| Identidade | É para | Exemplo |
| --- | --- | --- |
| **Usuário** | Uma pessoa | `ana@loja.example` |
| **Convidado** (B2B) | Pessoa de outra empresa | O consultor externo |
| **Grupo** | Várias pessoas de uma vez | `time-plataforma` |
| **Managed identity** | Um recurso do Azure | O Container App que lê o cofre |
| **Service principal** | Um programa fora do Azure | O pipeline do GitHub |

## O crachá é um token

Depois de conferir quem você é, o Entra ID entrega um **token de acesso**: um texto assinado, com validade de cerca de uma hora, que diz quem é você e para qual serviço o token vale. O serviço confere a assinatura e nem precisa perguntar ao porteiro de novo.

É o mesmo mecanismo do OAuth 2.0 e do OpenID Connect.

## Usuários e grupos por código

O Terraform mexe no Entra ID por outro provider, o **azuread**:

```hcl grupos.tf
data "azuread_client_config" "atual" {}

resource "azuread_group" "plataforma" {
  display_name     = "time-plataforma"
  security_enabled = true
  owners           = [data.azuread_client_config.atual.object_id]
}

data "azuread_user" "ana" {
  user_principal_name = "ana@loja.example"
}

resource "azuread_group_member" "ana" {
  group_object_id  = azuread_group.plataforma.object_id
  member_object_id = data.azuread_user.ana.object_id
}
```

```bash
az ad signed-in-user show --query "{nome:displayName, id:id}"
az ad group member list --group time-plataforma --query "[].displayName" --output tsv
```

> [!sim] Permissão para grupo, nunca para pessoa
>
> A Ana saiu do time? Tire do grupo e **todas** as permissões vão junto. Com permissão direta, alguém precisa lembrar de cada lugar, e ninguém lembra.

## Duas famílias de papéis

| | Papéis do Entra ID | Papéis do Azure (RBAC) |
| --- | --- | --- |
| Mandam em | Usuários, grupos, aplicativos | VMs, bancos, redes |
| Exemplo | Global Administrator | Owner, Contributor |

O **Global Administrator** cria usuários, mas não abre uma VM só por isso. Ele **pode se dar** acesso, e essa elevação fica registrada.

> [!atencao] Contas de emergência
>
> Mantenha **duas** contas administradoras só na nuvem, com chave de segurança física, fora das regras que poderiam trancar todo mundo do lado de fora. Guarde bem e **teste** de tempos em tempos. O MFA obrigatório da Microsoft vale para elas também.
