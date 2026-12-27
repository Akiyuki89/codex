> [!definicao]
>
> Uma **função** é um pedaço pequeno de código que o Google executa quando algo acontece. O produto se chamava **Cloud Functions**. Hoje é o **Cloud Run functions**: a função vira um serviço do Cloud Run.

> [!analogia] O sensor da porta do mercado
>
> Ele não faz quase nada: alguém chegou, **abre**. Não precisa de um funcionário parado ali o dia inteiro. É uma reação simples a um acontecimento.

```animacao
sensor-da-porta
```

## Os dois tipos

```ts index.ts
import { http, cloudEvent, type CloudEvent } from "@google-cloud/functions-framework";

// 1. alguém chamou uma URL
http("saudacao", (pedido, resposta) => {
  resposta.json({ ola: String(pedido.query["nome"] ?? "visitante") });
});

// 2. algo aconteceu: chegou um arquivo no bucket
interface Arquivo {
  bucket: string;
  name: string;
  contentType: string;
}

cloudEvent("aoReceberNota", async (evento: CloudEvent<Arquivo>) => {
  const arquivo = evento.data;
  if (!arquivo?.contentType.startsWith("application/pdf")) return;

  // evento.id é o mesmo se a entrega for repetida
  console.log(JSON.stringify({ evento: evento.id, nota: arquivo.name }));
});
```

Teste no seu computador antes de publicar:

```bash
npx functions-framework --target=saudacao --port=8080
```

## Publicar

```bash
gcloud run deploy saudacao \
  --source=. --function=saudacao --base-image=nodejs24 \
  --region=southamerica-east1 --no-allow-unauthenticated
```

Com Terraform, e reagindo a arquivos:

```hcl funcao.tf
resource "google_cloudfunctions2_function" "nota" {
  name     = "ao-receber-nota"
  location = "southamerica-east1"

  build_config {
    runtime     = "nodejs24"
    entry_point = "aoReceberNota"
    source {
      storage_source {
        bucket = google_storage_bucket.codigo.name
        object = google_storage_bucket_object.funcao.name
      }
    }
  }

  service_config {
    available_memory      = "256M"
    timeout_seconds       = 60
    max_instance_count    = 10
    service_account_email = google_service_account.api.email
  }

  event_trigger {
    event_type            = "google.cloud.storage.object.v1.finalized"
    retry_policy          = "RETRY_POLICY_RETRY"
    service_account_email = google_service_account.api.email
    event_filters {
      attribute = "bucket"
      value     = google_storage_bucket.notas.name
    }
  }
}

resource "google_storage_bucket" "codigo" {
  name                        = "loja-prod-codigo"
  location                    = "southamerica-east1"
  uniform_bucket_level_access = true
}

resource "google_storage_bucket_object" "funcao" {
  # o nome muda com o conteúdo, e é isso que dispara a publicação
  name   = "funcao-${filemd5("${path.module}/funcao.zip")}.zip"
  bucket = google_storage_bucket.codigo.name
  source = "${path.module}/funcao.zip"
}
```

> [!atencao] A função que chama a si mesma
>
> Ela reage a arquivos do bucket e grava a miniatura **no mesmo bucket**. A miniatura é um arquivo novo, que dispara a função de novo, sem fim, com a fatura subindo. Grave em **outro** bucket.

> [!atencao] Repetir para sempre
>
> Com a repetição ligada, uma mensagem impossível é tentada por até 24 horas. No erro que não tem conserto, registre e **termine sem erro**. Devolva erro só no que pode dar certo depois, como uma rede fora do ar.

## Função ou serviço?

| Função | Serviço no Cloud Run |
| --- | --- |
| Uma reação, poucas linhas | Várias rotas |
| Sem Dockerfile | Você controla o sistema e as bibliotecas |
| Cola entre serviços | O produto em si |

> [!dominio]
>
> Por baixo é a mesma máquina: mesma escala, mesma rede, mesmos limites. Mudar de função para serviço é escrever um Dockerfile e um pequeno servidor. Por isso, na dúvida, comece pela função e não se preocupe em errar.
