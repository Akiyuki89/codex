> [!definicao]
>
> O **Azure SQL** é uma família: o mesmo motor do SQL Server, com graus diferentes de controle e de trabalho.

## Qual delas

```ramos
De onde você vem?
Sistema novo, um banco -> SQL Database
Muitos bancos pequenos, um por cliente -> Elastic pool
SQL Server antigo, com jobs e consultas entre bancos -> Managed Instance
Preciso do sistema operacional ou de uma versão antiga -> SQL Server em VM
```

| | SQL Database | Managed Instance | SQL Server em VM |
| --- | --- | --- | --- |
| Compatível com o SQL Server | Quase tudo | **Quase 100%** | 100% |
| SQL Agent, consultas entre bancos | Não | Sim | Sim |
| Quem aplica correções | Azure | Azure | **Você** |
| Fica dentro da VNet | Por private endpoint | Sim, sempre | Sim |

## Elastic pool: rachar a pizza

> [!analogia] Pizza dividida
>
> Dez amigos, cada um com fome em uma hora diferente. Dez pizzas inteiras sobram. **Três no meio da mesa** servem a todos.

```animacao
pizza-dividida
```

```hcl pool.tf
resource "azurerm_mssql_elasticpool" "clientes" {
  name                = "pool-clientes"
  resource_group_name = azurerm_resource_group.loja.name
  location            = azurerm_resource_group.loja.location
  server_name         = azurerm_mssql_server.loja.name
  max_size_gb         = 100

  sku {
    name     = "GP_Gen5"
    tier     = "GeneralPurpose"
    family   = "Gen5"
    capacity = 4
  }

  per_database_settings {
    min_capacity = 0
    max_capacity = 2 # nenhum cliente come a pizza inteira
  }
}
```

É o desenho clássico de um [SaaS com um banco por cliente](/conceitos/saas-multi-tenant-no-azure).

> [!atencao] Todos com fome na mesma hora
>
> Se os cem bancos têm pico às 9h, o pool não ajuda: a conta precisa cobrir a **soma** dos picos.

## Outra região, mesmo endereço

Um **failover group** copia os bancos para outra região e dá um nome que **segue** quem está ativo.

```hcl outra-regiao.tf
resource "azurerm_mssql_server" "reserva" {
  name                = "sql-loja-reserva"
  resource_group_name = azurerm_resource_group.loja.name
  location            = "southcentralus"
  version             = "12.0"

  azuread_administrator {
    login_username              = azuread_group.dbas.display_name
    object_id                   = azuread_group.dbas.object_id
    azuread_authentication_only = true
  }
}

resource "azurerm_mssql_failover_group" "loja" {
  name      = "fog-loja" # fog-loja.database.windows.net
  server_id = azurerm_mssql_server.loja.id
  databases = [azurerm_mssql_database.loja.id]

  partner_server {
    id = azurerm_mssql_server.reserva.id
  }

  read_write_endpoint_failover_policy {
    mode = "Manual"
  }
}
```

A aplicação usa `fog-loja.database.windows.net`. Na troca, o nome aponta para a outra região, e nada muda no código.

> [!sim] Manual é o recomendado
>
> A troca automática pode acontecer por um problema passageiro, e trocar de região significa **perder os últimos segundos** de dados. Deixe uma pessoa decidir, com o passo escrito e ensaiado.
