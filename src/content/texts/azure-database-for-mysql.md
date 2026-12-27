> [!definicao]
>
> O **Azure Database for MySQL** (*Flexible Server*) é o MySQL gerenciado. É a escolha natural para WordPress, Magento e sistemas que já nasceram em MySQL.

> [!analogia] Irmãos
>
> Mesma casa, mesmas regras, gênios diferentes. Quem conhece o serviço de [PostgreSQL](/conceitos/azure-database-for-postgresql) já sabe **nove décimos** deste.

```hcl mysql.tf
resource "random_password" "mysql" {
  length  = 32
  special = false
}

resource "azurerm_mysql_flexible_server" "blog" {
  name                   = "mysql-loja-blog"
  resource_group_name    = azurerm_resource_group.loja.name
  location               = azurerm_resource_group.loja.location
  version                = "8.4"
  sku_name               = "GP_Standard_D2ds_v4"
  administrator_login    = "admloja"
  administrator_password = random_password.mysql.result
  backup_retention_days  = 14
  public_network_access  = "Disabled"
  zone                   = "1"

  storage {
    size_gb            = 64
    auto_grow_enabled  = true
    io_scaling_enabled = true
  }

  high_availability {
    mode                      = "ZoneRedundant"
    standby_availability_zone = "2"
  }
}
```

> [!nao] Senha no estado do Terraform
>
> `random_password` fica gravada no [estado](/conceitos/terraform-state-no-azure). Prefira o login pelo Entra ID, ou o argumento `administrator_password_wo`, que o Terraform usa e **não** guarda.

## O que muda em relação ao PostgreSQL

| | MySQL | PostgreSQL |
| --- | --- | --- |
| Pool de conexões embutido | Não | PgBouncer |
| Velocidade do disco | Pode subir sozinha (`io_scaling`) | Você define |
| Busca por vetores | Limitada | Extensão `pgvector` |
| Réplica alimentada de fora | Sim, bom para migrar | Pelo serviço de migração |

> [!atencao] Veio do MariaDB?
>
> O serviço gerenciado de MariaDB foi **desligado em setembro de 2025**. O destino indicado é o MySQL Flexible Server. Teste antes: os dois se afastaram e têm diferenças de sintaxe.

> [!atencao] Fuso e acentos
>
> Confira `time_zone` e `character_set_server`. O correto para português, e para emoji, é `utf8mb4`. Um banco antigo em `latin1` troca *"ação"* por *"aÃ§Ã£o"*.
