> [!definicao]
>
> Uma **storage account** é o espaço onde o Azure guarda os seus dados. Ela define o **nome**, a **região**, quantas **cópias** existem e **quem entra**.

> [!analogia] O galpão
>
> Você aluga um **galpão** e escolhe o endereço e a segurança. Dentro dele há quatro seções: caixas soltas, armários de pasta, uma esteira e um fichário.

```animacao
galpao
```

## As quatro seções

| Serviço | Guarda | Exemplo |
| --- | --- | --- |
| [Blob](/conceitos/azure-blob-storage) | Arquivos de qualquer tamanho | Fotos, vídeos, backups |
| [Files](/conceitos/azure-files) | Uma pasta de rede | Sistema antigo que grava em `Z:\` |
| **Queue** | Recados pequenos, de até 64 KB | Fila simples e barata |
| **Table** | Linhas soltas, sem relações | Registros simples em grande volume |

Para mensagens com mais exigência, use o [Service Bus](/conceitos/azure-service-bus). Para tabelas com mais recursos, o [Cosmos DB](/conceitos/azure-cosmos-db).

## Criar do jeito certo

```hcl storage.tf
resource "azurerm_storage_account" "arquivos" {
  name                     = "stlojaarquivos01" # único no mundo, 3 a 24 letras e números
  resource_group_name      = azurerm_resource_group.loja.name
  location                 = azurerm_resource_group.loja.location
  account_tier             = "Standard"
  account_replication_type = "ZRS"

  min_tls_version                 = "TLS1_2"
  shared_access_key_enabled       = false # ninguém entra com a chave mestra
  default_to_oauth_authentication = true
  allow_nested_items_to_be_public = false # nada anônimo

  blob_properties {
    versioning_enabled = true

    delete_retention_policy {
      days = 14
    }

    container_delete_retention_policy {
      days = 14
    }
  }
}

resource "azurerm_role_assignment" "app_grava" {
  scope                = azurerm_storage_account.arquivos.id
  role_definition_name = "Storage Blob Data Contributor"
  principal_id         = azurerm_user_assigned_identity.app.principal_id
}
```

Com a chave desligada, o Terraform também precisa entrar por identidade:

```hcl provider.tf
provider "azurerm" {
  features {}
  storage_use_azuread = true
}
```

> [!atencao] Sou Owner e recebo 403
>
> **Owner** manda na **conta**, e não nos **dados**. Para ler arquivos, é preciso um papel com **Data** no nome, como `Storage Blob Data Reader`. Depois de dar o papel, espere alguns minutos.

> [!nao] A chave de acesso no código
>
> Cada conta tem duas chaves que abrem **tudo**, para sempre, sem dizer quem usou. Vazou uma? Quem achou lê e apaga o que quiser. Com `shared_access_key_enabled = false`, elas deixam de servir.

## Uma conta ou várias?

Separe quando mudar o **dono**, a **regra de segurança**, o número de **cópias** ou o **volume**. Logs, uploads de clientes e backups pedem contas diferentes.

> [!dominio]
>
> A conta tem limites próprios de requisições por segundo e de banda. Muito acima deles, você recebe `503 Server Busy`. Os dados são repartidos pelo **começo do nome**: nomes que começam todos com a data de hoje se concentram em um ponto só. Em volume alto, comece por algo variado, como o ID do cliente.
