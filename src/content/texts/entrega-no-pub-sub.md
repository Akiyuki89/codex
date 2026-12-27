> [!definicao]
>
> A **assinatura** define **como** a mensagem chega, quanto tempo o consumidor tem e o que acontece quando ele falha.

> [!analogia] Correio ou entrega em casa
>
> No **pull**, você vai à agência quando tem tempo e leva quantas cartas aguentar. No **push**, o carteiro toca a campainha a cada carta. Ninguém atendeu? Ele volta mais tarde, cada vez **esperando mais**. Endereço errado? A carta vai para a caixa de **devolvidas**.

```animacao
carteiro-e-devolvidas
```

## Os jeitos de receber

| Jeito | Use quando |
| --- | --- |
| **Pull** contínuo | Processo sempre ligado: GKE, VM, worker pool |
| **Push** | Cloud Run e funções: acordam com a mensagem |
| **BigQuery** | Só quer guardar para analisar. Sem código |
| **Cloud Storage** | Arquivar em lotes |

## Push para o Cloud Run, com tudo no lugar

```hcl entrega.tf
resource "google_pubsub_topic" "falhas" {
  name = "pedidos-falhas"
}

resource "google_pubsub_subscription" "nota" {
  name                 = "pedidos-nota"
  topic                = google_pubsub_topic.pedidos.id
  filter               = "attributes.tipo = \"PedidoCriado\""
  ack_deadline_seconds = 60

  push_config {
    push_endpoint = "${google_cloud_run_v2_service.api.uri}/eventos/pedidos"
    oidc_token {
      service_account_email = google_service_account.eventos.email
    }
  }

  # espera 10 s, depois mais, até 10 min
  retry_policy {
    minimum_backoff = "10s"
    maximum_backoff = "600s"
  }

  # na sexta falha, sai do caminho
  dead_letter_policy {
    dead_letter_topic     = google_pubsub_topic.falhas.id
    max_delivery_attempts = 6
  }
}

# sem esta assinatura, o que falhou se perde
resource "google_pubsub_subscription" "falhas" {
  name                       = "pedidos-falhas-guardadas"
  topic                      = google_pubsub_topic.falhas.id
  message_retention_duration = "1209600s" # 14 dias
}

resource "google_service_account" "eventos" {
  account_id = "loja-eventos"
}

# quem move para o tópico de falhas é o próprio Pub/Sub
resource "google_project_service_identity" "pubsub" {
  provider = google-beta
  service  = "pubsub.googleapis.com"
}

resource "google_pubsub_topic_iam_member" "falhas" {
  topic  = google_pubsub_topic.falhas.id
  role   = "roles/pubsub.publisher"
  member = google_project_service_identity.pubsub.member
}

resource "google_pubsub_subscription_iam_member" "nota" {
  subscription = google_pubsub_subscription.nota.id
  role         = "roles/pubsub.subscriber"
  member       = google_project_service_identity.pubsub.member
}
```

> [!atencao] As duas permissões que todos esquecem
>
> O agente do Pub/Sub precisa **publicar** no tópico de falhas e **consumir** da assinatura original. Sem elas, não aparece erro na criação: a mensagem só volta, para sempre.

## O que o serviço recebe

```ts recebe.ts
import { createServer } from "node:http";
import { z } from "zod";

const Envelope = z.object({
  message: z.object({ messageId: z.string(), data: z.string() }),
  deliveryAttempt: z.number().optional(),
});
const Pedido = z.object({ id: z.string(), total: z.number() });

createServer(async (pedido, resposta) => {
  const partes: Buffer[] = [];
  for await (const parte of pedido) partes.push(parte as Buffer);

  const { message } = Envelope.parse(JSON.parse(Buffer.concat(partes).toString()));
  const dados = Pedido.parse(JSON.parse(Buffer.from(message.data, "base64").toString()));

  console.log(message.messageId, dados.id);
  resposta.writeHead(204).end(); // 2xx é o "recebi"; o resto volta
}).listen(8080);
```

## O prazo para confirmar

Passou do `ack_deadline` sem resposta, o Pub/Sub entende que você morreu e **entrega de novo**, com o primeiro ainda trabalhando. No pull, as bibliotecas renovam o prazo sozinhas por até uma hora. No push, o máximo é de **10 minutos**.

> [!nao] Sem espera entre as tentativas
>
> O padrão é reenviar **na hora**. Com o banco fora do ar, dez mil mensagens batem na porta sem parar e impedem o banco de voltar. Configure sempre o `retry_policy`.

> [!dominio]
>
> Olhe duas medidas: o **número** de mensagens paradas e a **idade da mais antiga** (`oldest_unacked_message_age`). A segunda é a que importa para o cliente: mil mensagens com 5 segundos é um dia bom, e dez mensagens com 6 horas é um problema. Alerte pela idade.
