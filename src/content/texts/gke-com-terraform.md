> [!definicao]
>
> O **GKE** é o Kubernetes do Google Cloud. No modo **Autopilot**, você cria o cluster e o Google cuida dos servidores.

> [!analogia] O carro com motorista
>
> No Standard, você aluga o carro: escolhe o modelo, abastece, troca o pneu. No Autopilot, diz **para onde vai**. O preço é pela viagem, e o motorista cuida do resto.

```animacao
carro-com-motorista-terraform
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

resource "google_compute_subnetwork" "gke" {
  name                     = "loja-gke"
  network                  = google_compute_network.loja.id
  region                   = "southamerica-east1"
  ip_cidr_range            = "10.0.0.0/20"
  private_ip_google_access = true

  secondary_ip_range {
    range_name    = "pods"
    ip_cidr_range = "10.4.0.0/14"
  }
  secondary_ip_range {
    range_name    = "servicos"
    ip_cidr_range = "10.8.0.0/20"
  }
}

resource "google_container_cluster" "loja" {
  name                = "loja"
  location            = "southamerica-east1"
  enable_autopilot    = true
  deletion_protection = true

  network    = google_compute_network.loja.id
  subnetwork = google_compute_subnetwork.gke.id

  ip_allocation_policy {
    cluster_secondary_range_name  = "pods"
    services_secondary_range_name = "servicos"
  }

  release_channel {
    channel = "REGULAR"
  }

  private_cluster_config {
    enable_private_nodes = true
  }

  master_authorized_networks_config {
    cidr_blocks {
      display_name = "escritorio"
      cidr_block   = "203.0.113.10/32"
    }
  }
}
```

```text terraform validate
Success! The configuration is valid.
```

## Entrar

```bash
gcloud container clusters get-credentials loja --region southamerica-east1
kubectl get nodes
```

## Linha por linha

| Trecho | Por quê |
| --- | --- |
| As duas faixas secundárias | Cada pod ganha um endereço. São **muitos** |
| `enable_private_nodes` | Os servidores não têm endereço público |
| `master_authorized_networks_config` | Só estes endereços falam com o painel |
| `release_channel` | As atualizações chegam sozinhas, já testadas |

A faixa dos pods **não aumenta** com facilidade depois. Uma `/14` parece exagero, e é o que evita recriar o cluster no ano que vem.

## Autopilot ou Standard?

| | Autopilot | Standard |
| --- | --- | --- |
| Servidores | O Google escolhe | Você cria os grupos |
| Cobrança | Pelo que os pods **pedem** | Pelos servidores ligados |
| Liberdade | Algumas restrições de segurança | Total |

Comece no Autopilot. Mudar depois pede outro cluster.

No Standard, o costume é apagar o grupo padrão e declarar o seu:

```hcl exemplo
resource "google_container_node_pool" "geral" {
  name       = "geral"
  cluster    = google_container_cluster.loja.id
  node_count = 2

  node_config {
    machine_type = "e2-standard-2"
  }
}
```

## O que roda dentro

O mesmo conselho do [EKS](/conceitos/eks-com-terraform): o Terraform constrói o prédio; Argo CD, Flux ou Helm cuidam das lojas.

> [!sim] Regional em produção
>
> `location` com uma região distribui o painel em três zonas. Com uma zona, ele para durante as atualizações.

> [!nao] Pods sem `resources.requests` no Autopilot
>
> Ele aplica um valor padrão, e você paga por ele, precisando ou não.

> [!atencao] Só validado
>
> O provider aceitou o código, e o cluster não foi criado. Em um projeto real, a criação leva por volta de dez minutos.
