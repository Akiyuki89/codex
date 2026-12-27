> [!definicao]
>
> O **Azure Key Vault** guarda **segredos** (senhas, tokens), **chaves** de criptografia e **certificados**, controla quem os lê e registra cada acesso.

> [!analogia] Cofre de hotel
>
> A joia não fica na gaveta nem no bolso do mensageiro. Fica no **cofre da recepção**: só retira quem prova quem é, e o livro anota **quem abriu e quando**.

```animacao
cofre-da-recepcao
```

## As três gavetas

| | Você pede | O cofre faz |
| --- | --- | --- |
| **Segredo** | *"Me dê a senha"* | Entrega o valor |
| **Chave** | *"Assine isto para mim"* | Usa a chave **lá dentro** e devolve o resultado |
| **Certificado** | *"Cuide deste domínio"* | Emite, guarda e renova |

## Criar

```hcl cofre.tf
resource "azurerm_key_vault" "loja" {
  name                       = "kv-loja-prod" # único no mundo, até 24 letras
  resource_group_name        = azurerm_resource_group.loja.name
  location                   = azurerm_resource_group.loja.location
  tenant_id                  = data.azuread_client_config.atual.tenant_id
  sku_name                   = "standard"
  rbac_authorization_enabled = true
  soft_delete_retention_days = 90
  purge_protection_enabled   = true # ninguém apaga de vez antes do prazo

  network_acls {
    default_action = "Deny"
    bypass         = "AzureServices"
  }
}

# a aplicação lê segredos, e só isso
resource "azurerm_role_assignment" "app_le_segredos" {
  scope                = azurerm_key_vault.loja.id
  role_definition_name = "Key Vault Secrets User"
  principal_id         = azurerm_user_assigned_identity.app.principal_id
}
```

> [!atencao] Dono do cofre, sem a combinação
>
> **Owner** e **Contributor** não leem segredos. Para gravar, você precisa de **Key Vault Secrets Officer**. É de propósito: quem administra a infraestrutura não precisa conhecer as senhas.

## Guardar sem deixar rastro no Terraform

```hcl segredo.tf
variable "token_parceiro" {
  type      = string
  ephemeral = true # não vai para o plano nem para o estado
}

resource "azurerm_key_vault_secret" "parceiro" {
  name             = "token-parceiro"
  key_vault_id     = azurerm_key_vault.loja.id
  value_wo         = var.token_parceiro
  value_wo_version = 3 # aumente para gravar um valor novo
  expiration_date  = "2027-06-30T00:00:00Z"
  content_type     = "token da transportadora"
}
```

Com `value`, o segredo ficaria escrito no [arquivo de estado](/conceitos/terraform-state-no-azure). O sufixo `_wo` quer dizer *write-only*.

## Usar

| Onde roda | Como chega |
| --- | --- |
| [App Service](/conceitos/azure-app-service) e Functions | `@Microsoft.KeyVault(...)` na configuração |
| [Container Apps](/conceitos/azure-container-apps) | `key_vault_secret_id` no segredo |
| [AKS](/conceitos/identidade-no-aks) | CSI driver ou SDK com Workload Identity |
| VM ou código próprio | SDK, com `DefaultAzureCredential` |

> [!nao] Ler o cofre a cada requisição
>
> Ele não é um banco: tem limite de chamadas, e você recebe `429`. Leia ao **iniciar**, guarde na memória e atualize de hora em hora.

## Trocar sem derrubar

```fluxo
Criar a senha B no sistema de destino, com a A ainda valendo
Gravar a B como nova versão do segredo
Esperar as aplicações pegarem a B
Desligar a A
```

O [Event Grid](/conceitos/azure-event-grid) avisa **30 dias antes** de um segredo vencer (`SecretNearExpiry`). Ligue esse aviso a uma função que faça a troca.

> [!dominio]
>
> Apagar um segredo o deixa recuperável por 7 a 90 dias. O **nome fica preso** nesse tempo: recriar com o mesmo nome dá erro de conflito. Recupere em vez de recriar: `az keyvault secret recover`. A mesma regra vale para o **cofre** inteiro.
