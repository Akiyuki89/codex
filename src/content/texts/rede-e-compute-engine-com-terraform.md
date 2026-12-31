> [!definicao]
>
> Aqui vão as três peças básicas: a **rede**, a **regra de firewall** e o **servidor** (*Compute Engine*).

> [!analogia] O porteiro que acompanha
>
> O escritório não tem porta para a rua. Quem precisa entrar fala com a **portaria do prédio**, mostra o crachá, e o porteiro **acompanha** até a sala.

```animacao
porteiro-que-acompanha-terraform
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

resource "google_compute_subnetwork" "sp" {
  name                     = "loja-sp"
  network                  = google_compute_network.loja.id
  region                   = "southamerica-east1"
  ip_cidr_range            = "10.0.10.0/24"
  private_ip_google_access = true
}

resource "google_compute_firewall" "ssh_pelo_iap" {
  name          = "loja-ssh-iap"
  network       = google_compute_network.loja.id
  source_ranges = ["35.235.240.0/20"]
  target_tags   = ["ssh"]

  allow {
    protocol = "tcp"
    ports    = ["22"]
  }
}

resource "google_service_account" "api" {
  account_id   = "loja-api"
  display_name = "Servidor da API"
}

resource "google_compute_instance" "api" {
  name         = "loja-api-1"
  machine_type = "e2-micro"
  zone         = "southamerica-east1-a"
  tags         = ["ssh"]

  boot_disk {
    initialize_params {
      image = "debian-cloud/debian-13"
      size  = 10
    }
  }

  network_interface {
    subnetwork = google_compute_subnetwork.sp.id
  }

  service_account {
    email  = google_service_account.api.email
    scopes = ["cloud-platform"]
  }

  shielded_instance_config {
    enable_secure_boot = true
  }

  metadata = {
    enable-oslogin = "TRUE"
  }
}
```

```text terraform validate
Success! The configuration is valid.
```

## O que está escondido aí

| Trecho | Por quê |
| --- | --- |
| `auto_create_subnetworks = false` | O padrão cria uma sub-rede em **cada região do mundo** |
| Sem `access_config` | O servidor **não ganha** endereço público |
| `35.235.240.0/20` | A faixa do IAP, o porteiro do Google |
| `private_ip_google_access` | Fala com as APIs do Google sem internet |
| `enable-oslogin` | O acesso SSH segue as permissões do IAM |

## Entrar no servidor

```bash
gcloud compute ssh loja-api-1 --zone southamerica-east1-a --tunnel-through-iap
```

Nenhuma porta aberta para a internet, e o acesso de cada pessoa fica registrado.

## Vários servidores

Para um grupo que se conserta sozinho, troque a instância por um molde e um grupo:

```hcl exemplo
resource "google_compute_region_instance_group_manager" "api" {
  name               = "loja-api"
  region             = "southamerica-east1"
  base_instance_name = "loja-api"
  target_size        = 2

  version {
    instance_template = google_compute_instance_template.api.id
  }
}
```

É o equivalente ao [Auto Scaling Group](/conceitos/ec2-auto-scaling-com-terraform).

```ramos
Preciso de um servidor?
Tenho um contêiner que atende HTTP -> Cloud Run
Preciso do sistema operacional ou de GPU -> Compute Engine
```

> [!sim] Uma conta de serviço por função
>
> A conta padrão do Compute Engine é usada por todos. Crie a sua, só com o necessário.

> [!nao] `source_ranges = ["0.0.0.0/0"]` na porta 22
>
> As tentativas de invasão começam em minutos.

> [!atencao] `tags` não são `labels`
>
> No Compute Engine, `tags` são etiquetas **de rede**, usadas pelo firewall. Para custos e organização, use `labels`.
