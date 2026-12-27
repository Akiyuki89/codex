> [!definicao]
>
> Na **Shared VPC**, um projeto chamado **host** é dono da rede e empresta as sub-redes a outros projetos, os **projetos de serviço**. Os recursos ficam em cada projeto, mas todos na mesma rede.

> [!analogia] A rua é do condomínio, a casa é sua
>
> O condomínio cuida da rua, do portão e do encanamento. Cada morador cuida da **sua casa** e paga a **sua luz**. Ninguém precisa construir uma rua particular para chegar ao vizinho.

```animacao
rua-do-condominio
```

## Quem cuida do quê

| Assunto | Projeto host | Projeto de serviço |
| --- | --- | --- |
| VPC, sub-redes, rotas | **Sim** | Só usa |
| Firewall, NAT, VPN | **Sim** | Não |
| VMs, clusters, Cloud Run | Não | **Sim** |
| Conta e cota das máquinas | Não | **Sim** |

## Montar

```hcl shared-vpc.tf
# este projeto passa a emprestar a rede
resource "google_compute_shared_vpc_host_project" "rede" {
  project = "loja-rede"
}

# este projeto passa a usar a rede do outro
resource "google_compute_shared_vpc_service_project" "prod" {
  host_project    = google_compute_shared_vpc_host_project.rede.project
  service_project = "loja-prod"
}

# e o time só pode usar UMA sub-rede
resource "google_compute_subnetwork_iam_member" "prod" {
  project    = "loja-rede"
  region     = "southamerica-east1"
  subnetwork = google_compute_subnetwork.app.name
  role       = "roles/compute.networkUser"
  member     = "group:devs@loja.example"
}
```

Depois, no projeto `loja-prod`, a VM aponta para a sub-rede do outro projeto pelo caminho completo: `projects/loja-rede/regions/southamerica-east1/subnetworks/loja-app`.

> [!atencao] Os agentes de serviço também precisam
>
> GKE, Cloud Run e outros criam coisas na rede **em seu nome**, usando contas do Google. Elas precisam de `compute.networkUser` na sub-rede. É a causa mais comum de "permission denied" em Shared VPC, porque ninguém lembra que essas contas existem.

## Compartilhar, ligar ou separar?

```ramos
Dois projetos precisam conversar
Mesma empresa, um time central de rede -> Shared VPC
Times que querem redes independentes -> VPC Peering ou Network Connectivity Center
Só um serviço precisa ser visto -> Private Service Connect
Produção e teste -> Redes separadas, sem ligação
```

> [!sim] Um host para produção, outro para o resto
>
> Emprestar a mesma rede para produção e desenvolvimento economiza uma tarde e custa a tranquilidade. Um erro de firewall no teste não pode derrubar a loja.

> [!nao] Dar networkUser no projeto host inteiro
>
> O time passa a enxergar **todas** as sub-redes, inclusive a dos bancos. Dê por sub-rede.
