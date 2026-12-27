> [!definicao]
>
> O **Azure Managed Redis** é o Redis oferecido como serviço: um armazém em **memória**, que responde em menos de um milissegundo.

> [!analogia] O bloco de notas na mesa
>
> O arquivo oficial fica no porão (*banco*). O que você consulta toda hora está anotado **no bloco**, ao alcance da mão. Se o bloco molhar, você desce ao porão e anota de novo.

> [!atencao] O antigo tem data para acabar
>
> O **Azure Cache for Redis** (Basic, Standard e Premium) termina em **30 de setembro de 2028**, e o Enterprise, em **31 de março de 2027**. Crie coisas novas só no Managed Redis.

## As famílias

| Família | Memória por vCPU | Para |
| --- | --- | --- |
| **Balanced** (B) | 4:1 | **Comece aqui** |
| **Memory Optimized** (M) | 8:1 | Muito dado, pouca conta |
| **Compute Optimized** (X) | 2:1 | Muitos comandos por segundo |
| **Flash Optimized** (A) | Memória e SSD | Volumes enormes, com parte menos usada |

O menor, `Balanced_B0`, custa cerca de **US$ 17 por mês** por nó (Brazil South, dez. 2026).

## Criar

```hcl redis.tf
resource "azurerm_managed_redis" "loja" {
  name                      = "redis-loja-prod"
  resource_group_name       = azurerm_resource_group.loja.name
  location                  = azurerm_resource_group.loja.location
  sku_name                  = "Balanced_B1"
  high_availability_enabled = true
  public_network_access     = "Disabled"

  default_database {
    access_keys_authentication_enabled = false # só Entra ID
    client_protocol                    = "Encrypted"
    clustering_policy                  = "OSSCluster"
    eviction_policy                    = "AllKeysLRU"
  }
}

resource "azurerm_managed_redis_access_policy_assignment" "app" {
  managed_redis_id = azurerm_managed_redis.loja.id
  object_id        = azurerm_user_assigned_identity.app.principal_id
}
```

A porta é a **10000**, e não a 6379 nem a 6380 do serviço antigo.

## A política de cluster

| Política | O cliente | Escolha quando |
| --- | --- | --- |
| **OSSCluster** | Precisa entender cluster | **Padrão**: a mais rápida |
| **EnterpriseCluster** | Vê um endereço só | A biblioteca não entende cluster, ou você usa RediSearch |
| **NoCluster** | Um Redis simples | Até 25 GB, e comandos com várias chaves |

> [!atencao] CROSSSLOT
>
> Com `OSSCluster`, um comando com duas chaves falha se elas moram em pedaços diferentes. Junte-as com chaves entre `{}`: `{cli-42}:carrinho` e `{cli-42}:sessao` ficam no mesmo lugar. O [BullMQ](/conceitos/redis-por-tras-da-fila) exige isso.

## Encheu a memória?

| `eviction_policy` | O que acontece |
| --- | --- |
| `AllKeysLRU` | Sai o que não é usado há mais tempo. **Boa para cache** |
| `VolatileLRU` | Só sai o que tem prazo (padrão) |
| `NoEviction` | Nada sai, e gravar dá **erro**. Necessária para **filas** |

> [!sim] Filas e cache separados
>
> Em um só, ou o cache enche e trava a fila, ou a limpeza apaga tarefas. Use duas instâncias.
