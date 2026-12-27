> [!definicao]
>
> O **AlloyDB** é um banco **compatível com PostgreSQL** em que as máquinas e o armazenamento são separados. Várias máquinas de leitura enxergam o **mesmo** disco distribuído.

> [!analogia] Uma cozinha, vários salões
>
> No Cloud SQL, cada réplica é outro restaurante com a **própria despensa**: é preciso copiar tudo. No AlloyDB, há **uma despensa só**, enorme, e você abre mais salões em volta dela. Salão novo não precisa esperar a despensa ser copiada.

```animacao
despensa-compartilhada
```

## As peças

| Peça | O que faz |
| --- | --- |
| **Cluster** | O conjunto, com o armazenamento em várias zonas |
| **Instância primária** | Grava. Vem com reserva em outra zona |
| **Read pool** | Grupo de nós de leitura, com um endereço só |
| **Cluster secundário** | Cópia em outra região |

```hcl alloydb.tf
resource "google_alloydb_cluster" "loja" {
  cluster_id       = "loja"
  location         = "southamerica-east1"
  database_version = "POSTGRES_17"

  psc_config {
    psc_enabled = true
  }

  continuous_backup_config {
    enabled              = true
    recovery_window_days = 14
  }

  deletion_protection = true
}

resource "google_alloydb_instance" "primaria" {
  cluster           = google_alloydb_cluster.loja.name
  instance_id       = "primaria"
  instance_type     = "PRIMARY"
  availability_type = "REGIONAL"

  machine_config {
    cpu_count = 4
  }

  psc_instance_config {
    allowed_consumer_projects = ["123456789012"]
  }
}

resource "google_alloydb_instance" "leitura" {
  cluster       = google_alloydb_cluster.loja.name
  instance_id   = "leitura"
  instance_type = "READ_POOL"

  read_pool_config {
    node_count = 2
  }

  machine_config {
    cpu_count = 4
  }

  psc_instance_config {
    allowed_consumer_projects = ["123456789012"]
  }

  depends_on = [google_alloydb_instance.primaria]
}
```

## Relatório em cima do banco vivo

O PostgreSQL guarda **linha por linha**: ótimo para "o pedido 8412", ruim para "soma do ano". O **motor colunar** mantém na memória uma cópia **por coluna** do que é mais consultado, e escolhe sozinho qual usar. O seu SQL não muda.

> [!atencao] Isso não aposenta o BigQuery
>
> O motor colunar acelera relatórios **sobre os dados de hoje**. Histórico de anos, dados de dez sistemas e cinquenta analistas ao mesmo tempo ainda são trabalho do [BigQuery](/conceitos/bigquery).

## Qual banco relacional?

```ramos
O seu caso
Um sistema comum, até alguns TB -> Cloud SQL
Postgres no limite: leitura pesada, relatórios ao vivo -> AlloyDB
Gravação no mundo todo, ou além de uma máquina -> Spanner
MySQL ou SQL Server -> Cloud SQL
```

| | Cloud SQL | AlloyDB |
| --- | --- | --- |
| Motores | PostgreSQL, MySQL, SQL Server | Só PostgreSQL |
| Leitura | Réplicas com atraso | Nós sobre o mesmo armazenamento |
| Menor tamanho | Muito pequeno | Alguns processadores e bastante memória |
| Fatura mínima | Dezenas de dólares | Centenas |

> [!nao] Escolher pelo benchmark
>
> "Quatro vezes mais rápido" foi medido na carga de alguém. Copie os seus dados, rode as **suas** dez consultas mais pesadas nos dois e compare o preço junto com o tempo.

> [!dominio]
>
> A mudança de Cloud SQL para AlloyDB é tranquila por ser PostgreSQL dos dois lados, e o serviço de migração copia com o banco no ar. Voltar também dá. Já ir para o Spanner é outra conversa: muda a forma de escolher chaves e de escrever parte do SQL.
