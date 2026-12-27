> [!definicao]
>
> O **Azure Cosmos DB** é um banco **NoSQL** gerenciado, que guarda documentos JSON, se reparte sozinho entre máquinas e pode existir em várias regiões ao mesmo tempo.

> [!analogia] Plano de dados do celular
>
> Você não paga por "um celular". Paga por **megabytes**. No Cosmos, a moeda é a **RU**: ler um documento pequeno gasta 1. Procurar sem saber onde gasta centenas. Acabou a franquia do segundo? Espera o próximo.

```animacao
franquia-de-ru
```

## Quanto custa cada coisa

| Operação | Cerca de |
| --- | --- |
| Ler 1 documento de 1 KB, com ID e partição | **1 RU** |
| Gravar 1 documento de 1 KB | 5 a 6 RU |
| Consulta dentro de **uma** partição | De 3 RU para cima |
| Consulta que passa por **todas** as partições | Cresce com o número delas |

## Três formas de contratar

| Modo | Paga | Para |
| --- | --- | --- |
| **Serverless** | Pelo que usou | Testes, uso irregular |
| **Autoscale** | O pico de cada hora, entre 10% e 100% do teto | **A maioria** |
| **Provisioned** | Um valor fixo por segundo | Carga constante e conhecida |

Na Brazil South (dez. 2026), cada 100 RU/s custam cerca de **US$ 0,012 por hora**. O *free tier* dá **1.000 RU/s e 25 GB** para sempre, em uma conta por assinatura.

## Criar

```hcl cosmos.tf
resource "azurerm_cosmosdb_account" "loja" {
  name                         = "cosmos-loja-prod"
  resource_group_name          = azurerm_resource_group.loja.name
  location                     = azurerm_resource_group.loja.location
  offer_type                   = "Standard"
  kind                         = "GlobalDocumentDB"
  local_authentication_enabled = false # só Entra ID, sem chave

  consistency_policy {
    consistency_level = "Session"
  }

  geo_location {
    location          = azurerm_resource_group.loja.location
    failover_priority = 0
    zone_redundant    = true
  }

  backup {
    type = "Continuous"
    tier = "Continuous7Days"
  }
}

resource "azurerm_cosmosdb_sql_database" "loja" {
  name                = "loja"
  account_name        = azurerm_cosmosdb_account.loja.name
  resource_group_name = azurerm_resource_group.loja.name
}

resource "azurerm_cosmosdb_sql_container" "pedidos" {
  name                  = "pedidos"
  account_name          = azurerm_cosmosdb_account.loja.name
  database_name         = azurerm_cosmosdb_sql_database.loja.name
  resource_group_name   = azurerm_resource_group.loja.name
  partition_key_paths   = ["/clienteId"]
  partition_key_version = 2

  autoscale_settings {
    max_throughput = 4000
  }
}

# o papel de dados do Cosmos é próprio dele, e não do Azure RBAC comum
resource "azurerm_cosmosdb_sql_role_assignment" "app" {
  account_name        = azurerm_cosmosdb_account.loja.name
  resource_group_name = azurerm_resource_group.loja.name
  role_definition_id  = "${azurerm_cosmosdb_account.loja.id}/sqlRoleDefinitions/00000000-0000-0000-0000-000000000002"
  principal_id        = azurerm_user_assigned_identity.app.principal_id
  scope               = azurerm_cosmosdb_account.loja.id
}
```

O papel terminado em `...0002` já vem pronto e permite **ler e gravar** dados. O `...0001` só lê.

## Usar

```ts pedidos.ts
import { CosmosClient } from "@azure/cosmos";
import { DefaultAzureCredential } from "@azure/identity";

const cliente = new CosmosClient({
  endpoint: "https://cosmos-loja-prod.documents.azure.com",
  aadCredentials: new DefaultAzureCredential(),
});
const pedidos = cliente.database("loja").container("pedidos");

// a leitura mais barata que existe: ID e partição
const { resource, requestCharge } = await pedidos.item("ped-991", "cli-42").read();
console.log(resource, `custou ${requestCharge} RU`);

// a consulta presa a uma partição
const { resources } = await pedidos.items
  .query(
    { query: "SELECT TOP 20 * FROM p WHERE p.clienteId = @c ORDER BY p.criadoEm DESC", parameters: [{ name: "@c", value: "cli-42" }] },
    { partitionKey: "cli-42" },
  )
  .fetchAll();
```

Olhe o `requestCharge` **enquanto desenvolve**. É a conta de luz de cada consulta.

> [!atencao] Um 429 não é queda
>
> Ele diz *"você passou do limite deste segundo"*. O SDK já espera e tenta de novo. Alguns por dia são normais. Muitos, o tempo todo, pedem mais RU ou, com mais frequência, uma [chave de partição](/conceitos/partition-key-no-cosmos-db) melhor.

> [!nao] Cosmos porque "escala"
>
> Sem uma escala que um PostgreSQL não aguente, você paga mais e perde `JOIN` entre documentos, relatórios livres e a facilidade de mudar de ideia. Comece no relacional se **não souber** ainda quais perguntas vai fazer.
