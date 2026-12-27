> [!definicao]
>
> O **Datastream** replica um banco em uso para o BigQuery, mudança por mudança. O **Dataform** transforma esses dados com arquivos SQL guardados no Git, que sabem a ordem em que devem rodar.

> [!analogia] O cartório e a biblioteca
>
> O **Datastream** é o escrevente que copia cada linha do livro do cartório **no momento em que é escrita**. O **Dataform** é a bibliotecária: pega as cópias cruas, **organiza, confere** e põe na estante, sempre na mesma ordem.

```animacao
escrevente-e-bibliotecaria
```

## Copiar sem parar

Todo banco tem um **diário** com as mudanças. Ler esse diário é o que se chama de **CDC**, captura de mudanças.

```hcl replica.tf
resource "google_datastream_connection_profile" "origem" {
  display_name          = "Banco da loja"
  location              = "southamerica-east1"
  connection_profile_id = "banco-da-loja"

  postgresql_profile {
    hostname                       = "10.10.32.5"
    database                       = "loja"
    username                       = "datastream"
    secret_manager_stored_password = google_secret_manager_secret_version.datastream.id
  }

  private_connectivity {
    private_connection = google_datastream_private_connection.loja.id
  }
}

resource "google_datastream_connection_profile" "destino" {
  display_name          = "BigQuery"
  location              = "southamerica-east1"
  connection_profile_id = "bigquery"
  bigquery_profile {}
}

resource "google_datastream_stream" "loja" {
  display_name  = "Loja no BigQuery"
  location      = "southamerica-east1"
  stream_id     = "loja-no-bigquery"
  desired_state = "RUNNING"

  source_config {
    source_connection_profile = google_datastream_connection_profile.origem.id
    postgresql_source_config {
      publication      = "datastream"
      replication_slot = "datastream"
      include_objects {
        postgresql_schemas {
          schema = "public"
          postgresql_tables { table = "pedidos" }
          postgresql_tables { table = "clientes" }
        }
      }
    }
  }

  destination_config {
    destination_connection_profile = google_datastream_connection_profile.destino.id
    bigquery_destination_config {
      data_freshness = "900s" # até 15 minutos de atraso
      single_target_dataset {
        dataset_id = "loja-prod:${google_bigquery_dataset.bruto.dataset_id}"
      }
    }
  }

  backfill_all {} # copia o que já existia, e depois segue
}

resource "google_bigquery_dataset" "bruto" {
  dataset_id = "bruto"
  location   = "southamerica-east1"
}

resource "google_datastream_private_connection" "loja" {
  display_name          = "Rede da loja"
  location              = "southamerica-east1"
  private_connection_id = "loja"
  vpc_peering_config {
    vpc    = google_compute_network.loja.id
    subnet = "10.10.200.0/29"
  }
}

resource "google_secret_manager_secret_version" "datastream" {
  secret                 = google_secret_manager_secret.banco.id
  secret_data_wo         = var.senha_do_datastream
  secret_data_wo_version = 1
}

variable "senha_do_datastream" {
  type      = string
  sensitive = true
  ephemeral = true
}
```

No PostgreSQL, antes, crie a publicação e a marcação de leitura:

```sql
CREATE PUBLICATION datastream FOR TABLE pedidos, clientes;
SELECT pg_create_logical_replication_slot('datastream', 'pgoutput');
```

> [!atencao] O fluxo parado que enche o banco
>
> O banco guarda o diário **até alguém ler**. Se o Datastream ficar pausado, o disco cresce até parar a loja. Ponha um alerta no espaço, e apague a marcação se for desligar de vez.

> [!atencao] Mais fresco, mais caro
>
> Cada atualização faz o BigQuery juntar as mudanças na tabela. Zero de atraso faz isso o tempo todo. Quinze minutos atendem quase todo relatório.

## Arrumar com Dataform

Cada tabela é um arquivo. O `ref` diz de quem ela depende, e a ordem sai daí:

```sql definitions/pedidos_limpos.sqlx
config {
  type: "incremental",
  schema: "vendas",
  uniqueKey: ["id"],
  bigquery: { partitionBy: "DATE(criado_em)", clusterBy: ["estado"] },
  assertions: {
    nonNull: ["id", "cliente_id"],
    rowConditions: ["total >= 0"]
  }
}

SELECT
  p.id,
  p.cliente_id,
  UPPER(TRIM(c.estado)) AS estado,
  p.total,
  p.criado_em,
  p.atualizado_em
FROM ${ref("bruto", "public_pedidos")} AS p
JOIN ${ref("bruto", "public_clientes")} AS c ON c.id = p.cliente_id
${when(incremental(),
  `WHERE p.atualizado_em > (SELECT COALESCE(MAX(atualizado_em), TIMESTAMP '1970-01-01') FROM ${self()})`)}
```

As **asserções** são testes: se aparecer um total negativo, a execução avisa, e o que depende dela pode parar.

## Três camadas

| Camada | Tem | Quem usa |
| --- | --- | --- |
| **Bruto** | A cópia exata, sem mexer | Só o Dataform |
| **Limpo** | Nomes, tipos e regras certos | Analistas |
| **Pronto** | Respostas para o negócio | Painéis e diretoria |

> [!sim] Por que guardar o bruto
>
> Descobriu em março que a regra de janeiro estava errada? Com o bruto, basta **rodar de novo**. Sem ele, janeiro ficou errado para sempre.

> [!nao] Uma consulta agendada para cada tabela
>
> Dez consultas marcadas para as 5h, 5h10, 5h20... No dia em que a primeira atrasa, a segunda lê dados velhos, **sem erro nenhum**. Dependência se declara, e não se chuta pelo relógio.

> [!dominio]
>
> Mudança de estrutura é o ponto fraco. Coluna nova aparece sozinha no destino. Coluna **renomeada** vira uma nova, e a antiga para no tempo. Combine com o time da aplicação: mudança em tabela copiada passa por uma conversa, e o teste do Dataform é quem avisa se alguém esquecer.
