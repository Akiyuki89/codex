> [!definicao]
>
> O PostgreSQL do Azure oferece **alta disponibilidade**, **backup com volta no tempo** e **réplicas de leitura**. Cada um resolve um problema, e nenhum substitui o outro.

```animacao
tres-protecoes
```

| Aconteceu | Quem resolve | Perde dados? | Tempo |
| --- | --- | --- | --- |
| A máquina ou a zona caiu | **Alta disponibilidade** | Não | De 1 a 2 minutos, em geral |
| `DELETE` sem `WHERE` | **Backup (PITR)** | Só o que você decidir | De minutos a horas |
| Relatórios deixam tudo lento | **Réplica de leitura** | — | — |
| A região caiu | Réplica ou backup em outra região | Alguns minutos, ou até 1 hora | Depende do plano |

## Alta disponibilidade

> [!analogia] Piloto e copiloto
>
> O copiloto acompanha **cada manobra**. Se o piloto desmaia, ele assume com o avião na mesma altura. Mas, se o piloto virar para o lado errado, os dois vão juntos.

Uma cópia em outra zona recebe cada gravação **antes** da confirmação. Custa o **dobro**, porque são duas máquinas. Não existe no nível Burstable. Ensaie:

```bash
az postgres flexible-server restart --resource-group rg-loja-prod --name psql-loja-prod --failover Planned
```

O endereço é o mesmo. As conexões caem: a aplicação precisa **reconectar**.

## Voltar no tempo

```bash
az postgres flexible-server restore --resource-group rg-loja-prod \
  --name psql-loja-antes-do-erro --source-server psql-loja-prod \
  --restore-time "2026-12-26T14:04:00Z"
```

> [!atencao] Ele não volta o banco atual
>
> O resultado é **outro servidor**, como era às 14h04. Você confere e copia de volta só a tabela perdida. A rede, as regras e os administradores precisam ser refeitos, e por isso o ensaio importa.

O backup guarda de **7 a 35 dias** e perde no máximo uns 5 minutos. O **backup em outra região** (`geo_redundant_backup_enabled`) só pode ser ligado **ao criar** o servidor. Para guardar por anos, use o [Azure Backup](/conceitos/azure-backup).

## Conexões: o limite que ninguém vê

Cada conexão do PostgreSQL gasta memória, e uma máquina pequena aceita poucas centenas. Trinta instâncias com 20 conexões cada já são 600.

O **PgBouncer** embutido junta milhares de clientes em poucas conexões reais:

```hcl pgbouncer.tf
resource "azurerm_postgresql_flexible_server_configuration" "pgbouncer" {
  name      = "pgbouncer.enabled"
  server_id = azurerm_postgresql_flexible_server.loja.id
  value     = "true"
}

resource "azurerm_postgresql_flexible_server_configuration" "pgbouncer_preparadas" {
  name      = "pgbouncer.max_prepared_statements"
  server_id = azurerm_postgresql_flexible_server.loja.id
  value     = "200"
}
```

A aplicação troca só a porta: de `5432` para **`6432`**. Migrações e tarefas administrativas continuam na 5432.

> [!dominio]
>
> No modo padrão (*transaction*), a conexão real muda **a cada transação**. O que depende da sessão quebra: `SET` fora de transação, `LISTEN`, *advisory locks* de sessão. Comandos preparados só funcionam com `max_prepared_statements` acima de zero.

> [!sim] Réplica tem atraso
>
> A leitura na réplica pode estar alguns segundos atrás. Relatório? Ótimo. O cliente que **acabou** de trocar o endereço e recarregou a página? Leia do principal.
