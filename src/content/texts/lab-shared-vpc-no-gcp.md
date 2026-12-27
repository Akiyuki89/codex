> [!definicao]
>
> Você vai montar uma [Shared VPC](/conceitos/shared-vpc) com dois projetos, criar uma máquina **sem IP público** no projeto do time e provar, com testes, o que passa e o que não passa.

> [!analogia] O condomínio e o apartamento
>
> A **administradora** faz a rua, a portaria e a caixa d'água. O **morador** monta o apartamento e usa a rua, mas não pode mudar o muro. Neste laboratório, você será os dois.

> [!atencao] Precisa de uma organização
>
> A Shared VPC só existe **dentro de uma organização** do Google Cloud. Com uma conta pessoal, sem organização, leia os passos e faça o próximo laboratório. O custo é de poucos centavos por hora: uma máquina pequena e um NAT. **Destrua no fim.**

```animacao
dois-papeis-na-rede
```

## 1. O que preparar

- Dois projetos vazios, com cobrança ligada: um para a rede, outro para o time.
- Na organização, os papéis `roles/compute.xpnAdmin` e `roles/compute.networkAdmin`.

```arvore
lab/
├── main.tf
├── rede.tf      # a administradora
├── time.tf      # o morador
└── lab.tfvars
```

```ini lab.tfvars
projeto_rede = "TROQUE-lab-rede"
projeto_time = "TROQUE-lab-time"
eu           = "user:voce@exemplo.com"
```

## 2. A base

```hcl main.tf
terraform {
  required_version = ">= 1.11"
  required_providers {
    google = {
      source  = "hashicorp/google"
      version = "~> 8.12"
    }
  }
}

provider "google" {
  region = "southamerica-east1"
}

variable "projeto_rede" {
  type = string
}

variable "projeto_time" {
  type = string
}

variable "eu" {
  type        = string
  description = "Quem vai entrar na máquina, como user:voce@exemplo.com"
}

locals {
  apis = {
    rede     = [var.projeto_rede, "compute.googleapis.com"]
    dns      = [var.projeto_rede, "dns.googleapis.com"]
    testes   = [var.projeto_rede, "networkmanagement.googleapis.com"]
    maquina  = [var.projeto_time, "compute.googleapis.com"]
    entrada  = [var.projeto_time, "iap.googleapis.com"]
    registro = [var.projeto_time, "logging.googleapis.com"]
  }
}

resource "google_project_service" "apis" {
  for_each           = local.apis
  project            = each.value[0]
  service            = each.value[1]
  disable_on_destroy = false
}
```

## 3. A administradora faz a rua

```hcl rede.tf
resource "google_compute_shared_vpc_host_project" "rede" {
  project    = var.projeto_rede
  depends_on = [google_project_service.apis]
}

resource "google_compute_shared_vpc_service_project" "time" {
  host_project    = google_compute_shared_vpc_host_project.rede.project
  service_project = var.projeto_time
}

resource "google_compute_network" "lab" {
  project                 = var.projeto_rede
  name                    = "lab"
  auto_create_subnetworks = false
  depends_on              = [google_project_service.apis]
}

resource "google_compute_subnetwork" "time" {
  project                  = var.projeto_rede
  name                     = "time"
  network                  = google_compute_network.lab.id
  region                   = "southamerica-east1"
  ip_cidr_range            = "10.50.0.0/24"
  private_ip_google_access = true
}

# esta o time NÃO pode usar
resource "google_compute_subnetwork" "dados" {
  project       = var.projeto_rede
  name          = "dados"
  network       = google_compute_network.lab.id
  region        = "southamerica-east1"
  ip_cidr_range = "10.50.1.0/24"
}

# o papel vale em UMA sub-rede
resource "google_compute_subnetwork_iam_member" "time" {
  project    = var.projeto_rede
  region     = google_compute_subnetwork.time.region
  subnetwork = google_compute_subnetwork.time.name
  role       = "roles/compute.networkUser"
  member     = var.eu
}

# a portaria: SSH só pelo IAP
resource "google_compute_firewall" "iap" {
  project       = var.projeto_rede
  name          = "ssh-pelo-iap"
  network       = google_compute_network.lab.id
  source_ranges = ["35.235.240.0/20"]
  allow {
    protocol = "tcp"
    ports    = ["22"]
  }
}

# a saída
resource "google_compute_router" "lab" {
  project = var.projeto_rede
  name    = "lab"
  region  = "southamerica-east1"
  network = google_compute_network.lab.id
}

resource "google_compute_router_nat" "lab" {
  project                            = var.projeto_rede
  name                               = "lab"
  router                             = google_compute_router.lab.name
  region                             = "southamerica-east1"
  nat_ip_allocate_option             = "AUTO_ONLY"
  source_subnetwork_ip_ranges_to_nat = "ALL_SUBNETWORKS_ALL_IP_RANGES"
}
```

## 4. O morador monta o apartamento

```hcl time.tf
resource "google_service_account" "vm" {
  project      = var.projeto_time
  account_id   = "vm-do-lab"
  display_name = "Sem nenhum papel, de propósito"
}

resource "google_compute_instance" "vm" {
  project      = var.projeto_time # a máquina é do time
  name         = "vm-do-time"
  zone         = "southamerica-east1-a"
  machine_type = "e2-micro"

  boot_disk {
    initialize_params {
      image = "debian-cloud/debian-13"
    }
  }

  network_interface {
    subnetwork = google_compute_subnetwork.time.id # a rua é da administradora
  }

  metadata = {
    enable-oslogin = "TRUE"
  }

  service_account {
    email  = google_service_account.vm.email
    scopes = ["cloud-platform"]
  }

  depends_on = [
    google_compute_shared_vpc_service_project.time,
    google_compute_subnetwork_iam_member.time,
    google_compute_router_nat.lab,
  ]
}

resource "google_iap_tunnel_instance_iam_member" "eu" {
  project  = var.projeto_time
  zone     = google_compute_instance.vm.zone
  instance = google_compute_instance.vm.name
  role     = "roles/iap.tunnelResourceAccessor"
  member   = var.eu
}
```

```bash
terraform init
terraform plan -var-file=lab.tfvars -out=plano.bin
terraform apply plano.bin
```

## 5. Provar

```bash
export TIME=TROQUE-lab-time REDE=TROQUE-lab-rede ZONA=southamerica-east1-a

# 1. entra sem IP público
gcloud compute ssh vm-do-time --project=$TIME --zone=$ZONA --tunnel-through-iap

# 2. lá dentro: a saída funciona, e o endereço que aparece é o do NAT
curl -s https://ifconfig.me; echo

# 3. que sub-redes o time enxerga? Só "time" deve aparecer
gcloud compute networks subnets list-usable --project=$REDE
```

```bash
# 4. o Google confirma: da internet, a porta 22 está fechada
gcloud network-management connectivity-tests create rua-fechada --project=$REDE \
  --source-ip-address=203.0.113.10 --source-network-type=non-gcp-network \
  --destination-instance=projects/$TIME/zones/$ZONA/instances/vm-do-time \
  --destination-port=22 --protocol=TCP
```

| Teste | Esperado |
| --- | --- |
| SSH pelo IAP | Entra |
| Internet a partir da VM | Sai pelo NAT |
| Criar VM na sub-rede `dados` com o usuário do time | **Recusado**, por falta de permissão |
| Da internet para a porta 22 | **Não chega** |

> [!atencao] Você tem poder demais para o terceiro teste
>
> Se a sua conta é dona do projeto da rede, nada é recusado. Peça a um colega para tentar, ou crie uma conta de serviço só com `compute.instanceAdmin.v1` no projeto do time e use `--impersonate-service-account`.

## 6. Desafios

- [ ] Crie um registro `api.lab.interno` em uma zona privada e resolva o nome de dentro da VM
- [ ] Ligue os [Flow Logs](/conceitos/vpc-flow-logs-no-gcp) e ache a sua própria sessão de SSH
- [ ] Coloque um segundo projeto de serviço, com a sua própria sub-rede

## 7. Limpar

```bash
gcloud network-management connectivity-tests delete rua-fechada --project=$REDE --quiet
terraform destroy -var-file=lab.tfvars
```

> [!dominio]
>
> O teste que falha **quando deve** é o mais importante deste laboratório. Rede que só foi testada no "funciona" costuma estar aberta demais. Leve o hábito para o trabalho: para cada regra que libera, um teste do que ela **não** libera.
