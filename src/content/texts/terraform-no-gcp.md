> [!definicao]
>
> O **Terraform** cria a infraestrutura a partir de arquivos de texto. O **provider google** é o tradutor: ele transforma cada bloco em chamadas às APIs do Google Cloud.

> [!analogia] A planta e o mestre de obras
>
> O arquivo `.tf` é a **planta**. O Terraform é o **mestre de obras**: ele compara a planta com o que já está construído e faz só a diferença. O provider é quem fala a língua dos fornecedores do Google.

```animacao
planta-e-obra-gcp
```

## O primeiro projeto

```hcl main.tf
terraform {
  required_version = ">= 1.15"

  required_providers {
    google = {
      source  = "hashicorp/google"
      version = "~> 8.12"
    }
  }

  # onde fica o estado, o caderno do que já foi criado
  backend "gcs" {
    bucket = "loja-tfstate"
    prefix = "rede"
  }
}

provider "google" {
  project = "loja-prod"
  region  = "southamerica-east1"

  # etiqueta em tudo: a fatura agradece
  default_labels = {
    ambiente   = "prod"
    time       = "plataforma"
    gerenciado = "terraform"
  }
}

locals {
  apis = ["run.googleapis.com", "sqladmin.googleapis.com", "secretmanager.googleapis.com"]
}

resource "google_project_service" "apis" {
  for_each = toset(local.apis)
  service  = each.value

  # não desliga a API ao destruir: outro time pode estar usando
  disable_on_destroy = false
}
```

```bash
gcloud auth application-default login   # a credencial que o Terraform usa
terraform init                          # baixa o provider
terraform plan                          # mostra o que vai mudar
terraform apply                         # constrói
```

## google ou google-beta

| Provider | Quando usar |
| --- | --- |
| `google` | Sempre que o recurso existir nele |
| `google-beta` | Só para o recurso ou o campo que ainda está em teste |

Os dois convivem. Escolha por recurso, com `provider = google-beta`, em vez de trocar o projeto inteiro.

## As armadilhas de quem começa

> [!atencao] A API acabou de ser ligada
>
> Ligar uma API leva um ou dois minutos para valer em todo lugar. Se a primeira execução falhar com `SERVICE_DISABLED`, espere e rode de novo. Para garantir a ordem, use `depends_on = [google_project_service.apis]`.

> [!atencao] Não consigo destruir
>
> Cloud SQL, GKE, Cloud Run e outros nascem com `deletion_protection = true`. Para remover, mude para `false`, rode `apply` e só então `destroy`. É um cinto de segurança, não um defeito.

> [!nao] Usar google_project_iam_policy sem ler a documentação
>
> Esse recurso **substitui todas** as permissões do projeto, inclusive as que o Google usa por dentro, e pode trancar você do lado de fora. Prefira `google_project_iam_member`, que só acrescenta. A diferença está em [IAM](/conceitos/iam-do-gcp).

> [!dominio]
>
> Por padrão, o provider põe a etiqueta `goog-terraform-provisioned` no que cria. Com ela, dá para listar pelo console o que nasceu **fora** do Terraform, o que é um bom começo de faxina.

> [!sim] Um projeto do Google por ambiente, um estado por camada
>
> Rede, dados e aplicação em estados separados deixam cada `plan` rápido e cada erro pequeno. O caminho completo está em [estado do Terraform](/conceitos/terraform-state-no-gcp).
