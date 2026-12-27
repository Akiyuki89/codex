> [!definicao]
>
> O **Azure RBAC** controla o acesso com uma frase de três partes: **quem** (principal) recebe **qual papel** (role) em **qual escopo** (scope).

> [!analogia] A chave do hotel
>
> O cartão do hotel junta três coisas: **o hóspede**, **o que ele abre** (quarto, academia) e **qual andar**. A camareira tem um cartão que abre todos os quartos, mas só do 3º andar, e não abre o cofre.

```animacao
cartao-do-hotel
```

## Os papéis do dia a dia

| Papel | Pode | Cuidado |
| --- | --- | --- |
| **Reader** | Ver | Não vê segredos nem dados |
| **Contributor** | Criar, mudar e apagar | Não dá permissão a ninguém |
| **Owner** | Tudo, inclusive dar permissão | Pouquíssimas pessoas |
| **User Access Administrator** | Só gerenciar permissões | É quase um Owner disfarçado |
| **Storage Blob Data Reader** | Ler arquivos | Papel de **dados** |
| **Key Vault Secrets User** | Ler segredos | Papel de **dados** |

Existem centenas de papéis prontos. Procure o mais específico antes de criar um:

```bash
az role definition list --query "[?contains(roleName,'Service Bus')].{papel:roleName, faz:description}" --output table
```

## Dar permissão

```hcl permissoes.tf
# o time inteiro lê produção
resource "azurerm_role_assignment" "leitura" {
  scope                = azurerm_resource_group.loja.id
  role_definition_name = "Reader"
  principal_id         = azuread_group.plataforma.object_id
}

# o aplicativo só envia mensagens, e só nesta fila
resource "azurerm_role_assignment" "envia" {
  scope                = azurerm_servicebus_queue.pedidos.id
  role_definition_name = "Azure Service Bus Data Sender"
  principal_id         = azurerm_user_assigned_identity.app.principal_id
  principal_type       = "ServicePrincipal"
}
```

Compare os escopos: o segundo é **uma fila**, não o resource group. Quanto menor o escopo, menor o estrago.

## Quem tem acesso a isto?

```bash
az role assignment list --scope $(az group show -n rg-loja-prod --query id -o tsv) \
  --include-inherited --query "[].{quem:principalName, papel:roleDefinitionName, onde:scope}" --output table
```

O `--include-inherited` é importante: sem ele, o acesso que vem **de cima** não aparece, e é justamente o que surpreende.

## Papel sob medida

Quando nenhum papel pronto serve, crie um. Este reinicia VMs, e só:

```hcl papel.tf
resource "azurerm_role_definition" "reinicia_vm" {
  name        = "Reiniciador de VM"
  scope       = azurerm_resource_group.loja.id
  description = "Vê e reinicia máquinas. Não cria nem apaga."

  permissions {
    actions = [
      "Microsoft.Compute/virtualMachines/read",
      "Microsoft.Compute/virtualMachines/restart/action",
    ]
  }

  assignable_scopes = [azurerm_resource_group.loja.id]
}
```

`actions` valem para o recurso, e `data_actions` valem para o conteúdo dele.

> [!atencao] Demora um pouco
>
> Uma permissão nova pode levar **alguns minutos** para valer. Se o Terraform cria a permissão e, em seguida, algo que depende dela, o erro 403 some na segunda tentativa. Um `depends_on` ajuda na ordem, mas não elimina a espera.

> [!nao] Contributor na assinatura para todos
>
> É o caminho mais rápido, e também o mais rápido para alguém apagar o banco errado. Dê acesso por **sistema**, para **grupos**, e use [PIM](/conceitos/privileged-identity-management) para o que é poderoso.
