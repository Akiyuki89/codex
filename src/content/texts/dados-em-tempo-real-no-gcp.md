> [!definicao]
>
> Uma arquitetura de **dados em tempo real** recebe eventos sem parar, reage em segundos e guarda tudo para análise. Cliques, sensores, vendas e entregas são exemplos.

> [!analogia] O rio e a represa
>
> O rio **não para** para ser medido. Um **medidor** na margem avisa na hora se a água subir. A **represa** guarda a água, e com calma se estuda o ano inteiro. Um não substitui o outro.

```animacao
rio-e-represa
```

## O desenho

```ramos
Do evento à resposta
Pub/Sub -> Recebe tudo, aguenta o pico e guarda se alguém cair
BigQuery, por assinatura direta -> Todos os eventos, para análise
Cloud Storage, por assinatura direta -> O bruto, barato, por anos
Dataflow -> Janelas, junções e alertas, quando for preciso
Bigtable ou Memorystore -> O último valor, lido em milissegundos
```

## Quão rápido, de verdade?

| O negócio precisa | Faça |
| --- | --- |
| "Saber de manhã" | Uma carga por noite. Esqueça o resto deste artigo |
| "Painel que se mexe" | Pub/Sub direto no BigQuery, e consulta a cada minuto |
| "Barrar a fraude antes de aprovar" | Decidir **na chamada**, com dados já prontos em memória |
| "Avisar se dez falhas ocorrerem em um minuto" | Dataflow, com janela |

> [!atencao] Tempo real é um custo contínuo
>
> Cada degrau de rapidez multiplica o preço e as peças. Pergunte o que alguém **faria diferente** sabendo em dois segundos, e não em cinco minutos. Quase sempre, nada.

## O caminho mais curto

Sem escrever código, do evento à tabela:

```hcl direto.tf
resource "google_pubsub_topic" "cliques" {
  name = "cliques"
}

resource "google_bigquery_dataset" "eventos" {
  dataset_id = "eventos"
  location   = "southamerica-east1"
}

resource "google_bigquery_table" "cliques" {
  dataset_id          = google_bigquery_dataset.eventos.dataset_id
  table_id            = "cliques"
  deletion_protection = true

  time_partitioning {
    type          = "DAY"
    field         = "publish_time"
    expiration_ms = 34214400000 # 396 dias
  }

  schema = jsonencode([
    { name = "data", type = "JSON" },
    { name = "message_id", type = "STRING" },
    { name = "publish_time", type = "TIMESTAMP" },
    { name = "subscription_name", type = "STRING" },
    { name = "attributes", type = "JSON" },
  ])
}

data "google_project" "atual" {
  project_id = "loja-prod"
}

resource "google_bigquery_dataset_iam_member" "pubsub" {
  dataset_id = google_bigquery_dataset.eventos.dataset_id
  role       = "roles/bigquery.dataEditor"
  member     = "serviceAccount:service-${data.google_project.atual.number}@gcp-sa-pubsub.iam.gserviceaccount.com"
}

resource "google_pubsub_subscription" "cliques_bq" {
  name  = "cliques-no-bigquery"
  topic = google_pubsub_topic.cliques.id

  bigquery_config {
    table          = "loja-prod.${google_bigquery_dataset.eventos.dataset_id}.${google_bigquery_table.cliques.table_id}"
    write_metadata = true
  }

  dead_letter_policy {
    dead_letter_topic     = google_pubsub_topic.falhas.id
    max_delivery_attempts = 10
  }

  depends_on = [google_bigquery_dataset_iam_member.pubsub]
}
```

```sql
-- cliques por minuto, sem contar repetidos
SELECT
  TIMESTAMP_TRUNC(publish_time, MINUTE) AS minuto,
  COUNT(DISTINCT JSON_VALUE(data.id)) AS cliques
FROM eventos.cliques
WHERE publish_time > TIMESTAMP_SUB(CURRENT_TIMESTAMP(), INTERVAL 1 HOUR)
GROUP BY minuto
ORDER BY minuto DESC;
```

## O contrato do evento

| Campo | Para |
| --- | --- |
| `id` | Descartar o repetido |
| `ocorrido_em` | A hora do **fato**, e não a da chegada |
| `versao` | Mudar o formato sem quebrar quem lê |
| `origem` | Saber quem mandou |

> [!nao] Escrever linha por linha no banco da loja
>
> Mil cliques por segundo gravados no Cloud SQL disputam disco com as compras. A análise derruba a venda. Evento vai para o Pub/Sub, e o banco da loja nem fica sabendo.

> [!dominio]
>
> Um dia, a regra de cálculo vai estar errada, e será preciso **refazer três meses**. Com o bruto guardado no Cloud Storage, é uma tarde. O mesmo código que lê do Pub/Sub deve conseguir ler dos arquivos. Teste isso antes de precisar.
