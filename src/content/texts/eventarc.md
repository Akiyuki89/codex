> [!definicao]
>
> O **Eventarc** entrega **acontecimentos**. Um arquivo chegou no bucket, uma máquina foi criada, um usuário novo apareceu: ele filtra e chama o destino que você escolheu, sem código de ligação.

> [!analogia] A telefonista do hospital
>
> Chegou uma ambulância: ela liga para a **emergência**. Chegou uma encomenda: para o **almoxarifado**. Quem chega não precisa saber o ramal de ninguém. Ela tem uma **lista de regras** e disca certo.

```animacao
telefonista-de-eventos
```

## Um gatilho

```hcl gatilho.tf
resource "google_eventarc_trigger" "nota_chegou" {
  name            = "nota-chegou"
  location        = "southamerica-east1" # a mesma região do bucket
  service_account = google_service_account.eventos.email

  matching_criteria {
    attribute = "type"
    value     = "google.cloud.storage.object.v1.finalized"
  }
  matching_criteria {
    attribute = "bucket"
    value     = google_storage_bucket.notas.name
  }

  destination {
    cloud_run_service {
      service = google_cloud_run_v2_service.api.name
      region  = "southamerica-east1"
      path    = "/eventos/nota"
    }
  }
}

resource "google_project_iam_member" "eventos_recebe" {
  project = "loja-prod"
  role    = "roles/eventarc.eventReceiver"
  member  = google_service_account.eventos.member
}

resource "google_cloud_run_v2_service_iam_member" "eventos" {
  name     = google_cloud_run_v2_service.api.name
  location = "southamerica-east1"
  role     = "roles/run.invoker"
  member   = google_service_account.eventos.member
}

# o Cloud Storage avisa pelo Pub/Sub, e precisa poder publicar
data "google_storage_project_service_account" "gcs" {}

resource "google_project_iam_member" "gcs_publica" {
  project = "loja-prod"
  role    = "roles/pubsub.publisher"
  member  = data.google_storage_project_service_account.gcs.member
}
```

## O que chega

```http
POST /eventos/nota
ce-id: 1096434104173400
ce-type: google.cloud.storage.object.v1.finalized
ce-source: //storage.googleapis.com/projects/_/buckets/loja-prod-notas
ce-subject: objects/2026/12/8412.pdf
content-type: application/json

{"bucket": "loja-prod-notas", "name": "2026/12/8412.pdf", "size": "48213"}
```

Os cabeçalhos `ce-` são do **CloudEvents**, um padrão aberto. O `ce-id` é o que você guarda para reconhecer um evento repetido.

## De onde vêm os eventos

| Origem | Exemplo |
| --- | --- |
| **Direta** do serviço | Arquivo criado no Cloud Storage |
| **Registro de auditoria** | Quase tudo: "uma tabela foi criada no BigQuery" |
| **Pub/Sub** | O que o seu programa publica |

> [!atencao] Evento de auditoria demora
>
> O que vem dos registros de auditoria pode levar minutos, e em alguns serviços exige ligar os registros de **acesso a dados**, que têm custo. Quando existe o evento direto, prefira.

## O barramento central

Com o **Advanced**, todos publicam em um **barramento**, e cada time cria a própria inscrição, com um filtro. Entre os dois, um **pipeline** transforma a mensagem e guarda as tentativas.

```hcl barramento.tf
resource "google_eventarc_message_bus" "loja" {
  location       = "us-central1"
  message_bus_id = "loja"
}

resource "google_eventarc_pipeline" "estoque" {
  location    = "us-central1"
  pipeline_id = "estoque"

  destinations {
    http_endpoint {
      uri = "https://estoque.loja.example/eventos"
    }
    authentication_config {
      google_oidc {
        service_account = google_service_account.eventos.email
      }
    }
  }

  retry_policy {
    max_attempts    = 5
    min_retry_delay = "5s"
    max_retry_delay = "60s"
  }
}

resource "google_eventarc_enrollment" "estoque" {
  location      = "us-central1"
  enrollment_id = "estoque"
  message_bus   = google_eventarc_message_bus.loja.id
  destination   = google_eventarc_pipeline.estoque.id
  cel_match     = "message.type == 'loja.pedido.criado' && message.uf == 'PE'"
}
```

| Standard | Advanced |
| --- | --- |
| Poucas ligações, dentro de um projeto | Muitos times e muitos projetos |
| Um gatilho por ligação | Um barramento, com controle central de quem publica |
| Filtro simples | Filtro com expressão e transformação |

> [!atencao] Confira a região
>
> Nem todas têm o Advanced. O exemplo usa `us-central1` por isso. Se a exigência é manter os dados no Brasil, verifique a lista antes de desenhar em cima dele.

> [!dominio]
>
> Não publique o evento do seu negócio fingindo ser um arquivo no bucket. Reagir a "arquivo criado" é ótimo para cola técnica. Mas `PedidoCriado` é um fato do negócio, com nome, versão e dono. Publique-o no [Pub/Sub](/conceitos/pub-sub) ou no barramento, e a troca do bucket por outra coisa não quebra ninguém.
