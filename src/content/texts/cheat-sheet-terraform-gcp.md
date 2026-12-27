> [!definicao]
>
> A **cola** do Terraform com o provider `google` 8. A explicação está em [Terraform no Google Cloud](/conceitos/terraform-no-gcp).

## Comandos

| Quero | Comando |
| --- | --- |
| Baixar os providers | `terraform init` |
| Subir a versão, dentro da regra | `terraform init -upgrade` |
| Formatar e conferir | `terraform fmt -recursive` e `terraform validate` |
| Ver a mudança | `terraform plan` |
| Guardar e aplicar **aquele** plano | `terraform plan -out=plano.bin`, depois `terraform apply plano.bin` |
| Alguém mexeu por fora? | `terraform plan -refresh-only` |
| Recriar um recurso | `terraform apply -replace=google_compute_instance.web` |
| Testar o módulo | `terraform test` |
| O que está no state | `terraform state list` |
| Soltar uma trava morta | `terraform force-unlock ID` |

## O começo de todo projeto

```hcl versions.tf
terraform {
  required_version = ">= 1.11"
  required_providers {
    google = {
      source  = "hashicorp/google"
      version = "~> 8.12"
    }
  }
  backend "gcs" {
    bucket = "loja-terraform-state"
    prefix = "producao/api"
  }
}

provider "google" {
  project = "loja-prod"
  region  = "southamerica-east1"

  default_labels = {
    ambiente = "producao"
    time     = "loja"
  }
}
```

## Blocos de sempre

```hcl blocos.tf
# ligar as APIs
resource "google_project_service" "apis" {
  for_each           = toset(["run.googleapis.com", "sqladmin.googleapis.com"])
  service            = each.key
  disable_on_destroy = false
}

# uma conta por serviço, com um papel
resource "google_service_account" "api" {
  account_id = "loja-api"
}

resource "google_project_iam_member" "api" {
  project = "loja-prod"
  role    = "roles/cloudsql.client"
  member  = google_service_account.api.member
}

# trazer o que já existe
import {
  to = google_storage_bucket.fotos
  id = "loja-prod-fotos"
}

# mudou o nome no código, e não na nuvem
moved {
  from = google_storage_bucket.imagens
  to   = google_storage_bucket.fotos
}

# parar de cuidar, sem apagar
removed {
  from = google_compute_instance.antiga
  lifecycle {
    destroy = false
  }
}
```

## Os três recursos de permissão

| Recurso | Faz | Risco |
| --- | --- | --- |
| `_iam_member` | **Acrescenta** uma pessoa a um papel | Baixo. É o padrão |
| `_iam_binding` | Define **todos** daquele papel | Tira quem não está na lista |
| `_iam_policy` | Define **toda** a política | Pode trancar você para fora |

> [!nao] `google_project_iam_policy` em um projeto vivo
>
> Ele apaga até as permissões que os próprios serviços do Google precisam. Muita gente já perdeu o acesso ao projeto assim. Use `_iam_member`.

## Pegadinhas

| O que acontece | Por quê |
| --- | --- |
| `API has not been used in project` | Falta ligar a API, ou ela foi ligada há menos de um minuto |
| O `destroy` é recusado | `deletion_protection` vem **ligado** em banco, cluster e Cloud Run. Mude para `false`, aplique, e só então destrua |
| Bucket não é apagado | Tem arquivos. `force_destroy = true` só em laboratório |
| O plano muda sempre a mesma coisa | O Google preenche um campo sozinho. Declare o valor, ou use `ignore_changes` |
| Nome já existe, logo após apagar | Cloud SQL, projetos e chaves guardam o nome por dias ou para sempre |
| `Provider produced inconsistent result` | Muitas vezes, basta rodar de novo |
| Recurso novo não existe no provider | Procure no `google-beta` |

## Senha fora do state

```hcl segredo.tf
ephemeral "random_password" "banco" {
  length = 32
}

resource "google_secret_manager_secret_version" "banco" {
  secret                 = google_secret_manager_secret.banco.id
  secret_data_wo         = ephemeral.random_password.banco.result
  secret_data_wo_version = 1 # aumente para trocar a senha
}
```

O que termina em `_wo` é enviado e **não é gravado**. Melhor ainda é não ter senha: use o login do IAM.

## Antes do apply

- [ ] O projeto no topo do plano é o que você imagina
- [ ] A linha `to destroy` diz **0**, ou você sabe o porquê
- [ ] Nada com banco, disco ou bucket em `must be replaced`
- [ ] Outra pessoa leu
