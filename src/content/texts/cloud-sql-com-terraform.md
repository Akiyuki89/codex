> [!definicao]
>
> O **Cloud SQL** é o banco gerenciado do Google Cloud. A parte que confunde é a rede: ele mora em uma rede **do Google**, e você precisa ligar as duas.

> [!analogia] A ponte entre os prédios
>
> O arquivo da empresa fica no prédio ao lado. Antes de pedir uma pasta, alguém precisa **construir a passarela**. Encomendar a pasta antes da passarela é o erro clássico.

```animacao
passarela-entre-predios-terraform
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

resource "google_compute_network" "loja" {
  name                    = "loja"
  auto_create_subnetworks = false
}

# A passarela
resource "google_compute_global_address" "google" {
  name          = "faixa-para-o-google"
  purpose       = "VPC_PEERING"
  address_type  = "INTERNAL"
  prefix_length = 16
  network       = google_compute_network.loja.id
}

resource "google_service_networking_connection" "google" {
  network                 = google_compute_network.loja.id
  service                 = "servicenetworking.googleapis.com"
  reserved_peering_ranges = [google_compute_global_address.google.name]
}

# O banco
resource "google_sql_database_instance" "loja" {
  name                = "loja"
  database_version    = "POSTGRES_18"
  region              = "southamerica-east1"
  deletion_protection = true

  settings {
    tier              = "db-f1-micro"
    edition           = "ENTERPRISE"
    availability_type = "ZONAL"
    disk_size         = 10
    disk_autoresize   = true

    ip_configuration {
      ipv4_enabled    = false
      private_network = google_compute_network.loja.id
      ssl_mode        = "ENCRYPTED_ONLY"
    }

    backup_configuration {
      enabled                        = true
      point_in_time_recovery_enabled = true
    }

    database_flags {
      name  = "cloudsql.iam_authentication"
      value = "on"
    }
  }

  depends_on = [google_service_networking_connection.google]
}

resource "google_sql_database" "loja" {
  name     = "loja"
  instance = google_sql_database_instance.loja.name
}

# Login sem senha
resource "google_service_account" "api" {
  account_id = "loja-api"
}

resource "google_sql_user" "api" {
  name     = trimsuffix(google_service_account.api.email, ".gserviceaccount.com")
  instance = google_sql_database_instance.loja.name
  type     = "CLOUD_IAM_SERVICE_ACCOUNT"
}

resource "google_project_iam_member" "api" {
  for_each = toset(["roles/cloudsql.client", "roles/cloudsql.instanceUser"])

  project = "loja-producao"
  role    = each.key
  member  = google_service_account.api.member
}
```

```text terraform validate
Success! The configuration is valid.
```

## Os três pontos difíceis

**O `depends_on` é necessário.** O banco cita a **rede**, e não a passarela. Sem essa linha, o Terraform pode criar o banco antes, e falha.

**O usuário sem senha.** O nome é o e-mail da conta de serviço, **sem** o final `.gserviceaccount.com`. É assim que o PostgreSQL do Cloud SQL espera.

**O nome fica preso.** Apagou o banco `loja`? O nome só pode ser usado de novo depois de cerca de uma semana. Em laboratório, use um sufixo aleatório.

## O Cloud Run chega lá

```hcl exemplo
template {
  vpc_access {
    network_interfaces {
      network    = google_compute_network.loja.id
      subnetwork = google_compute_subnetwork.sp.id
    }
    egress = "PRIVATE_RANGES_ONLY"
  }
}
```

Sem isso, ele não enxerga endereços privados.

## Duas proteções diferentes

`deletion_protection`, no recurso, segura só o **Terraform**. Para segurar também o painel e o `gcloud`, ligue `deletion_protection_enabled` dentro de `settings`.

> [!sim] `REGIONAL` em produção
>
> `availability_type = "REGIONAL"` mantém uma cópia em outra zona. Custa o dobro.

> [!nao] `db-f1-micro` para clientes de verdade
>
> É uma máquina dividida, sem garantia de serviço. Serve para testes.

> [!atencao] Destruir dá trabalho
>
> A passarela às vezes se recusa a sair, porque o Google ainda guarda algo na faixa. Espere algumas horas e tente de novo.
