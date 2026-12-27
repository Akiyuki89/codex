> [!definicao]
>
> O **Azure SQL Database** é o motor do **SQL Server** oferecido como serviço. Não há máquina, instalação nem atualização para você fazer: só o banco.

> [!analogia] Água encanada
>
> Você não cava poço, não cuida da bomba nem trata a água. **Abre a torneira**. E, no modo *serverless*, o registro fecha sozinho quando ninguém está em casa.

```animacao
agua-encanada
```

## Os níveis

| Nível | Para | Destaque |
| --- | --- | --- |
| **General Purpose** | A maioria | Bom preço; permite **serverless** |
| **Business Critical** | Muita transação, pouca latência | Discos locais e uma réplica de leitura incluída |
| **Hyperscale** | Bancos grandes ou que crescem | Até **128 TB**, com réplicas de leitura |

Existe também o modelo antigo, por **DTU**, que mistura CPU, memória e disco em um número só. Para começar algo novo, prefira **vCore**.

## Criar sem senha

```hcl sql.tf
resource "azuread_group" "dbas" {
  display_name     = "sql-administradores"
  security_enabled = true
}

resource "azurerm_mssql_server" "loja" {
  name                          = "sql-loja-prod" # único no mundo
  resource_group_name           = azurerm_resource_group.loja.name
  location                      = azurerm_resource_group.loja.location
  version                       = "12.0"
  minimum_tls_version           = "1.2"
  public_network_access_enabled = false

  azuread_administrator {
    login_username              = azuread_group.dbas.display_name
    object_id                   = azuread_group.dbas.object_id
    azuread_authentication_only = true # sem usuário e senha do SQL
  }
}

resource "azurerm_mssql_database" "loja" {
  name                        = "loja"
  server_id                   = azurerm_mssql_server.loja.id
  sku_name                    = "GP_S_Gen5_2" # S de serverless, até 2 vCores
  min_capacity                = 0.5
  auto_pause_delay_in_minutes = 60
  max_size_gb                 = 32

  short_term_retention_policy {
    retention_days = 14
  }

  lifecycle {
    prevent_destroy = true
  }
}
```

O "servidor" aqui não é uma máquina: é só um **nome** que agrupa bancos, login e regras de rede.

Dê acesso à aplicação, uma vez, dentro do banco:

```sql acesso.sql
CREATE USER [id-app] FROM EXTERNAL PROVIDER;
ALTER ROLE db_datareader ADD MEMBER [id-app];
ALTER ROLE db_datawriter ADD MEMBER [id-app];
```

E conecte sem senha:

```ts banco.ts
import sql from "mssql";

const pool = await sql.connect({
  server: "sql-loja-prod.database.windows.net",
  database: "loja",
  authentication: { type: "azure-active-directory-default", options: {} },
  options: { encrypt: true },
  pool: { max: 20 },
});

const { recordset } = await pool
  .request()
  .input("cliente", sql.UniqueIdentifier, "9b1f7c1e-6f0a-4a57-8c55-1f2d3e4a5b6c")
  .query("SELECT TOP 20 id, total FROM pedidos WHERE cliente_id = @cliente ORDER BY criado_em DESC");
```

> [!atencao] O primeiro da manhã recebe erro
>
> Um banco serverless **pausado** acorda com a primeira conexão, e **essa** conexão falha com o erro `40613`. Tente de novo depois de alguns segundos. Para uma loja 24 horas, desligue a pausa com `auto_pause_delay_in_minutes = -1`.

> [!sim] Estudar de graça
>
> A oferta gratuita dá, por banco, **100 mil segundos de vCore** e **32 GB** por mês, para até dez bancos por assinatura. Ao passar do limite, ele pode **pausar** até o mês seguinte, em vez de cobrar.

> [!dominio]
>
> Falhas passageiras fazem parte: durante uma atualização, o banco troca de máquina, e as conexões caem por segundos. O código precisa **tentar de novo**, com espera crescente. Não é defeito, é o contrato de um serviço gerenciado.
