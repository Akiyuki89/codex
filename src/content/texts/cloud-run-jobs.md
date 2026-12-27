> [!definicao]
>
> Um **job** do Cloud Run é um contêiner que **faz um trabalho e termina**. Um **worker pool** é um grupo de contêineres que trabalha **sem parar**, sem receber pedidos.

> [!analogia] O mutirão e o porteiro
>
> O **mutirão** tem hora para acabar: vinte pessoas pintam a escola, cada uma em uma sala, e vão embora. O **porteiro** fica lá sempre, esperando a próxima encomenda.

```animacao
mutirao-na-escola
```

## Dividir o trabalho

Cada tarefa recebe duas variáveis, e com elas descobre a sua parte:

```ts relatorio.ts
const minha = Number(process.env.CLOUD_RUN_TASK_INDEX ?? 0);
const total = Number(process.env.CLOUD_RUN_TASK_COUNT ?? 1);

const lojas = Array.from({ length: 95 }, (_, i) => `loja-${i + 1}`);

// a tarefa 3 de 10 cuida das lojas 4, 14, 24...
const minhas = lojas.filter((_, i) => i % total === minha);

for (const loja of minhas) {
  // grava com nome fixo: refazer substitui, e não duplica
  console.log(`relatorios/2026-12-26/${loja}.csv`);
}
```

```hcl job.tf
resource "google_cloud_run_v2_job" "relatorio" {
  name     = "relatorio-diario"
  location = "southamerica-east1"

  template {
    task_count  = 10
    parallelism = 5 # no máximo 5 de cada vez, para poupar o banco

    template {
      service_account = google_service_account.api.email
      timeout         = "1800s"
      max_retries     = 2

      containers {
        image = "southamerica-east1-docker.pkg.dev/loja-prod/imagens/relatorio:1.0.0"
        resources {
          limits = {
            cpu    = "2"
            memory = "2Gi"
          }
        }
      }
    }
  }
}
```

```bash
gcloud run jobs execute relatorio-diario --region=southamerica-east1 --wait
```

## Agendar

O [Cloud Scheduler](/conceitos/cloud-scheduler) chama a API do Cloud Run na hora marcada, com uma conta de serviço que tem `roles/run.invoker`.

> [!atencao] O job terminou "com sucesso" sem fazer nada
>
> O Cloud Run olha só o **código de saída**. Se o programa engole o erro e termina com zero, para ele deu tudo certo. Em caso de falha, saia com um número diferente de zero.

> [!nao] Migração do banco dentro do serviço
>
> Cada cópia que acorda tentaria migrar, ao mesmo tempo. Faça um **job** com a mesma imagem e rode **antes** de liberar a revisão nova.

## Quem consome uma fila

```hcl trabalhador.tf
resource "google_cloud_run_v2_worker_pool" "estoque" {
  name     = "estoque"
  location = "southamerica-east1"

  scaling {
    scaling_mode          = "MANUAL"
    manual_instance_count = 3
  }

  template {
    service_account = google_service_account.api.email
    containers {
      image = "southamerica-east1-docker.pkg.dev/loja-prod/imagens/estoque:4"
    }
  }
}
```

| Se a fila | Use |
| --- | --- |
| É o Pub/Sub, e cada mensagem é rápida | **Service**, com entrega por *push* |
| Precisa puxar em ritmo próprio, ou é Kafka | **Worker pool** |
| Enche uma vez por dia | **Job** agendado |

> [!dominio]
>
> Trabalho que pode esperar tem **desconto**: na execução adiada, ainda em Beta, o Google escolhe o horário dentro de 12 horas, em troca de um preço menor. Relatório da madrugada é o candidato perfeito. E tarefas com mais de uma hora devem gravar o progresso, porque a máquina embaixo delas pode ser trocada no meio.
