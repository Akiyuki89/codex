> [!definicao]
>
> O **Azure Database for PostgreSQL** (*Flexible Server*) é o PostgreSQL gerenciado do Azure. Você usa o banco, e a Microsoft faz backup, correção e troca de máquina.

> [!analogia] Carro com motorista e oficina
>
> O carro é o mesmo que você já conhece. Só não precisa trocar o óleo nem decorar a data da revisão.

## Os tamanhos

| Nível | Máquina | Para |
| --- | --- | --- |
| **Burstable** | `B_Standard_B1ms` | Estudo e testes. Cerca de US$ 26 por mês |
| **General Purpose** | `GP_Standard_D2ds_v5` | Produção. Cerca de US$ 175 por mês |
| **Memory Optimized** | `MO_Standard_E2ds_v5` | Muita consulta em memória |

O disco é cobrado à parte: cerca de US$ 0,22 por GB ao mês (Brazil South, dez. 2026).

## Criar

```hcl postgres.tf
resource "azurerm_postgresql_flexible_server" "loja" {
  name                          = "psql-loja-prod"
  resource_group_name           = azurerm_resource_group.loja.name
  location                      = azurerm_resource_group.loja.location
  version                       = "17"
  sku_name                      = "GP_Standard_D2ds_v5"
  storage_mb                    = 65536
  auto_grow_enabled             = true
  backup_retention_days         = 14
  zone                          = "1"
  public_network_access_enabled = false

  authentication {
    active_directory_auth_enabled = true
    password_auth_enabled         = false
    tenant_id                     = data.azuread_client_config.atual.tenant_id
  }

  high_availability {
    mode                      = "ZoneRedundant"
    standby_availability_zone = "2"
  }

  lifecycle {
    prevent_destroy = true
    ignore_changes  = [zone, high_availability[0].standby_availability_zone] # trocam em um failover
  }
}

resource "azurerm_postgresql_flexible_server_database" "loja" {
  name      = "loja"
  server_id = azurerm_postgresql_flexible_server.loja.id
}

resource "azurerm_postgresql_flexible_server_active_directory_administrator" "dbas" {
  server_name         = azurerm_postgresql_flexible_server.loja.name
  resource_group_name = azurerm_resource_group.loja.name
  tenant_id           = data.azuread_client_config.atual.tenant_id
  object_id           = azuread_group.dbas.object_id
  principal_name      = azuread_group.dbas.display_name
  principal_type      = "Group"
}
```

O disco **cresce e nunca encolhe**. Comece pequeno, com o crescimento automático ligado.

## Entrar sem senha

O "password" vira um **token** do Entra ID, que vale por cerca de uma hora:

```ts banco.ts
import { DefaultAzureCredential } from "@azure/identity";
import { Pool } from "pg";

const credencial = new DefaultAzureCredential();

export const pool = new Pool({
  host: "psql-loja-prod.postgres.database.azure.com",
  database: "loja",
  user: "id-app",
  ssl: true,
  max: 20,
  // chamada a cada conexão nova: o token nunca envelhece
  password: async () => (await credencial.getToken("https://ossrdbms-aad.database.windows.net/.default")).token,
});
```

Antes, um administrador cadastra a identidade no banco `postgres`:

```sql acesso.sql
SELECT * FROM pgaadauth_create_principal('id-app', false, false);
```

E, no banco `loja`, dá as permissões:

```sql permissoes.sql
GRANT USAGE ON SCHEMA public TO "id-app";
GRANT SELECT, INSERT, UPDATE, DELETE ON ALL TABLES IN SCHEMA public TO "id-app";
ALTER DEFAULT PRIVILEGES IN SCHEMA public GRANT SELECT, INSERT, UPDATE, DELETE ON TABLES TO "id-app";
```

## Extensões

```hcl extensoes.tf
resource "azurerm_postgresql_flexible_server_configuration" "extensoes" {
  name      = "azure.extensions"
  server_id = azurerm_postgresql_flexible_server.loja.id
  value     = "VECTOR,PG_TRGM,PG_STAT_STATEMENTS"
}
```

Sem isso, `CREATE EXTENSION vector` responde *"extension is not allow-listed"*.

> [!atencao] A rede se decide no nascimento
>
> Há dois caminhos: **private endpoint**, como acima, ou uma **sub-rede delegada** ao banco. Trocar um pelo outro depois exige criar outro servidor e migrar. Para projetos novos, private endpoint é o mais flexível.
