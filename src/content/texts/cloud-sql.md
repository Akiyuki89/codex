> [!definicao]
>
> O **Cloud SQL** é um banco relacional gerenciado. Por dentro é um PostgreSQL, MySQL ou SQL Server **comum**. O Google cuida da máquina, das cópias, das correções e da reserva.

> [!analogia] Apartamento com zelador
>
> Encanamento, elevador e portaria são problema do **zelador**. Mas a bagunça **dentro** do apartamento é sua. O zelador não arruma o seu armário, e o Google não cria os seus índices.

```animacao
zelador-do-banco
```

## O que é de quem

| O Google cuida | Você cuida |
| --- | --- |
| Sistema, instalação, correções | Tabelas, índices e consultas |
| Cópias e restauração | Testar a restauração |
| Trocar para a reserva | Reconectar sem derrubar a aplicação |
| Cifrar o disco | Quem tem permissão no banco |

## As duas edições

| | Enterprise | Enterprise Plus |
| --- | --- | --- |
| Disponibilidade prometida | 99,95%, sem contar manutenção | 99,99%, **contando** manutenção |
| Parada na manutenção | Menos de 30 segundos | Menos de **1 segundo** |
| Voltar a um ponto no tempo | Até 7 dias | Até 35 dias |
| Cache extra em SSD | Não | Sim |
| Pool de conexões pronto | Não | Sim |

> [!atencao] A edição padrão pode surpreender na fatura
>
> Do PostgreSQL 16 em diante, se você não disser nada, o Google cria a **Enterprise Plus**, bem mais cara. Escreva sempre `edition` no Terraform e `--edition` no `gcloud`.

## Uma instância de produção

```hcl banco.tf
resource "google_sql_database_instance" "loja" {
  name                = "loja"
  region              = "southamerica-east1"
  database_version    = "POSTGRES_18"
  deletion_protection = true

  settings {
    edition           = "ENTERPRISE"
    tier              = "db-custom-2-8192" # 2 vCPUs e 8 GB
    availability_type = "REGIONAL"         # reserva em outra zona

    disk_type             = "PD_SSD"
    disk_size             = 50
    disk_autoresize       = true
    disk_autoresize_limit = 500 # o teto, contra um erro de madrugada

    deletion_protection_enabled = true # protege também no painel

    ip_configuration {
      ipv4_enabled = false # sem endereço na internet
      ssl_mode     = "ENCRYPTED_ONLY"
      psc_config {
        psc_enabled               = true
        allowed_consumer_projects = ["loja-prod"]
      }
    }

    backup_configuration {
      enabled                        = true
      start_time                     = "05:00"
      point_in_time_recovery_enabled = true
      transaction_log_retention_days = 7
      backup_retention_settings {
        retained_backups = 30
      }
    }

    maintenance_window {
      day          = 2 # terça
      hour         = 6 # UTC: 3h em Brasília
      update_track = "stable"
    }

    insights_config {
      query_insights_enabled  = true
      record_application_tags = true
    }

    database_flags {
      name  = "cloudsql.iam_authentication"
      value = "on"
    }
  }
}

resource "google_sql_database" "loja" {
  name     = "loja"
  instance = google_sql_database_instance.loja.name
}
```

O endereço dentro da sua rede vem pelo [Private Service Connect](/conceitos/private-service-connect), que é o caminho recomendado hoje.

> [!atencao] O nome fica preso
>
> Apagou a instância `loja` e quer recriar com o mesmo nome? Durante cerca de uma semana, não dá. Em ambientes que sobem e descem, ponha um sufixo aleatório.

## Está lento?

O **Query Insights** mostra as consultas que mais pesam, com o plano de cada uma. Comece por ele, e não pelo aumento da máquina:

```sql
EXPLAIN (ANALYZE, BUFFERS)
SELECT * FROM pedidos WHERE cliente_id = 8412 ORDER BY criado_em DESC LIMIT 20;

-- leu a tabela inteira? falta um índice
CREATE INDEX CONCURRENTLY pedidos_cliente_data
  ON pedidos (cliente_id, criado_em DESC);
```

> [!nao] Dobrar a máquina para esconder um índice que falta
>
> Funciona por um mês, dobra a fatura e volta quando a tabela dobrar de tamanho.

> [!dominio]
>
> Quer parar de pagar à noite em um ambiente de teste? `gcloud sql instances patch loja-teste --activation-policy=NEVER` desliga a máquina. O disco e as cópias continuam cobrados. Combine com o [Cloud Scheduler](/conceitos/cloud-scheduler) para ligar às 8h.
