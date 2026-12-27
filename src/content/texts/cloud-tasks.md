> [!definicao]
>
> O **Cloud Tasks** guarda **tarefas** em filas e chama um endereço HTTP para cada uma, respeitando limites. Você responde ao cliente na hora e deixa o trabalho lento para depois.

> [!analogia] A senha da padaria
>
> Você pega a **senha** e vai fazer outra coisa. O balcão chama **dois por vez**, porque só há dois atendentes. Pode chegar um ônibus de turistas: a fila cresce, e o balcão **não se desespera**.

```animacao
senha-da-padaria
```

## A fila

```hcl fila.tf
resource "google_cloud_tasks_queue" "emails" {
  name     = "emails"
  location = "southamerica-east1"

  rate_limits {
    max_dispatches_per_second = 10 # o que o provedor de e-mail aceita
    max_concurrent_dispatches = 5
  }

  retry_config {
    max_attempts       = 8
    min_backoff        = "5s"
    max_backoff        = "600s"
    max_doublings      = 5
    max_retry_duration = "86400s"
  }

  stackdriver_logging_config {
    sampling_ratio = 1.0
  }
}

# quem cria tarefas
resource "google_cloud_tasks_queue_iam_member" "api" {
  name     = google_cloud_tasks_queue.emails.name
  location = google_cloud_tasks_queue.emails.location
  role     = "roles/cloudtasks.enqueuer"
  member   = google_service_account.api.member
}
```

## Criar uma tarefa

```ts agenda-email.ts
import { CloudTasksClient } from "@google-cloud/tasks";

const cliente = new CloudTasksClient();
const fila = cliente.queuePath("loja-prod", "southamerica-east1", "emails");

export async function lembrarDoCarrinho(carrinho: string) {
  const emDuasHoras = Math.floor(Date.now() / 1000) + 2 * 60 * 60;

  await cliente.createTask({
    parent: fila,
    task: {
      // com nome, o mesmo lembrete não entra duas vezes
      name: `${fila}/tasks/lembrete-${carrinho}`,
      scheduleTime: { seconds: emDuasHoras },
      dispatchDeadline: { seconds: 60 },
      httpRequest: {
        httpMethod: "POST",
        url: "https://api-123456789012.southamerica-east1.run.app/tarefas/lembrete",
        headers: { "Content-Type": "application/json" },
        body: Buffer.from(JSON.stringify({ carrinho })),
        oidcToken: {
          serviceAccountEmail: "loja-eventos@loja-prod.iam.gserviceaccount.com",
        },
      },
    },
  });
}
```

Quem cria a tarefa também precisa poder **usar** a conta do token: o papel `roles/iam.serviceAccountUser` sobre ela.

O destino responde **2xx** para "feito". Qualquer outra coisa volta para a fila. O prazo é de 10 minutos, ajustável até **30**.

> [!atencao] O nome fica reservado depois de usado
>
> Uma tarefa com nome, executada ou apagada, não pode ser recriada com o mesmo nome por um bom tempo. É ótimo contra repetição e ruim para "cancelar e criar de novo". Se for o caso, ponha um número de versão no nome.

> [!atencao] Nomes em sequência deixam a fila lenta
>
> O mesmo problema de sempre: `tarefa-1`, `tarefa-2` ou um nome que começa com a data caem no mesmo lugar. Comece por algo espalhado, como o identificador sorteado do carrinho.

## Tasks, Pub/Sub ou Scheduler

| Pergunta | Serviço |
| --- | --- |
| "**Aconteceu** isto, quem quiser que reaja" | Pub/Sub |
| "**Faça** isto, neste endereço, neste ritmo" | **Cloud Tasks** |
| "Toda segunda, às 8h" | Cloud Scheduler |

> [!nao] Esvaziar a fila sem olhar
>
> `gcloud tasks queues purge` apaga **tudo**, sem volta. Para uma emergência, use `gcloud tasks queues pause emails`: a fila para de chamar, continua recebendo, e você pensa com calma.

> [!dominio]
>
> A fila é o melhor lugar para respeitar o limite de um parceiro. Se ele aceita 10 chamadas por segundo **no total**, controlar isso em vinte cópias da sua API exige combinar entre elas. Na fila, é um número só. Crie uma fila por parceiro: o lento não atrasa os outros.
