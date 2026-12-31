> [!definicao]
>
> O **Cloud Run** recebe a imagem de um contêiner e devolve um endereço com HTTPS. Cresce com as visitas e pode descer a **zero**.

> [!analogia] A luz com sensor
>
> A luz do corredor acende quando alguém passa e apaga depois. Ninguém passou a noite inteira? **Não gastou nada**. O primeiro passo no escuro dura um segundo.

```animacao
luz-com-sensor-terraform
```

## O código

```hcl main.tf
terraform {
  required_providers {
    google = {
      source  = "hashicorp/google"
      version = "~> 8.0"
    }
  }
}

provider "google" {
  project = "loja-producao"
  region  = "southamerica-east1"
}

variable "imagem" {
  type    = string
  default = "us-docker.pkg.dev/cloudrun/container/hello"
}

resource "google_service_account" "api" {
  account_id = "loja-api"
}

resource "google_secret_manager_secret" "token" {
  secret_id = "loja-token"
  replication {
    auto {}
  }
}

resource "google_secret_manager_secret_iam_member" "api_le_token" {
  secret_id = google_secret_manager_secret.token.id
  role      = "roles/secretmanager.secretAccessor"
  member    = google_service_account.api.member
}

resource "google_cloud_run_v2_service" "api" {
  name     = "loja-api"
  location = "southamerica-east1"
  ingress  = "INGRESS_TRAFFIC_ALL"

  template {
    service_account = google_service_account.api.email

    scaling {
      min_instance_count = 0
      max_instance_count = 5
    }

    containers {
      image = var.imagem

      ports {
        container_port = 8080
      }
      resources {
        limits = {
          cpu    = "1"
          memory = "512Mi"
        }
      }
      env {
        name = "TOKEN"
        value_source {
          secret_key_ref {
            secret  = google_secret_manager_secret.token.secret_id
            version = "latest"
          }
        }
      }
      startup_probe {
        http_get {
          path = "/saude"
        }
      }
    }
  }

  depends_on = [google_secret_manager_secret_iam_member.api_le_token]
}

resource "google_cloud_run_v2_service_iam_member" "publico" {
  name     = google_cloud_run_v2_service.api.name
  location = google_cloud_run_v2_service.api.location
  role     = "roles/run.invoker"
  member   = "allUsers"
}

output "endereco" {
  value = google_cloud_run_v2_service.api.uri
}
```

```text terraform validate
Success! The configuration is valid.
```

O último recurso é o que torna o serviço **público**: “todo mundo pode chamar”. Tire-o, e só quem tem login do Google e a permissão consegue entrar.

O segredo precisa ter ao menos uma **versão** antes do primeiro `apply`. Crie com `gcloud secrets versions add loja-token --data-file=-`, para o valor não passar pelo Terraform.

## Zero ou um?

| `min_instance_count` | Custo parado | Primeira visita |
| --- | --- | --- |
| 0 | Nenhum | Espera o contêiner ligar |
| 1 | Uma instância o mês todo | Rápida |

## Um teto é obrigatório

`max_instance_count` limita a conta em um pico, e protege o banco: 5 instâncias com 10 conexões cada são 50 conexões.

## Quem troca a imagem?

Se o CI faz o deploy com `gcloud run deploy`, o Terraform vai querer voltar a imagem antiga. Diga que ela não é dele:

```hcl exemplo
lifecycle {
  ignore_changes = [
    template[0].containers[0].image,
    client,
    client_version,
  ]
}
```

> [!sim] Domínio próprio com um balanceador
>
> Para produção, um Load Balancer na frente dá domínio, CDN e proteção. O mapeamento direto de domínio tem limitações por região.

> [!nao] Guardar arquivos no disco do contêiner
>
> Ele some quando a instância apaga. Use o Cloud Storage.

> [!atencao] Só validado
>
> O código foi aceito pelo provider na versão 8. Não criei o serviço em um projeto real.
