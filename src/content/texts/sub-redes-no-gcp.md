> [!definicao]
>
> Uma **sub-rede** é uma fatia de endereços IP em **uma região**. Toda VM, todo nó de cluster e todo endereço interno sai de alguma fatia.

> [!analogia] A numeração das casas
>
> Antes de vender os lotes, o condomínio decide: rua A vai do 1 ao 1000, rua B do 1001 ao 2000. Se as duas ruas usarem os **mesmos números**, o carteiro não sabe para onde ir.
>
> E, depois que a rua encheu, é fácil aumentar para o terreno vazio ao lado. Encolher com gente morando, não.

## Ler uma faixa

| Faixa | Endereços | Utilizáveis | Serve para |
| --- | --- | --- | --- |
| `/29` | 8 | 4 | O mínimo aceito |
| `/24` | 256 | 252 | Um conjunto pequeno de VMs |
| `/20` | 4.096 | 4.092 | Uma aplicação média |
| `/16` | 65.536 | 65.532 | Os Pods de um cluster |

A cada número que diminui depois da barra, a faixa **dobra**. O Google guarda quatro endereços: os dois primeiros e os dois últimos.

## O plano da Loja

```arvore
10.0.0.0/8/ # tudo da empresa
├── 10.10.0.0/16/ # produção em São Paulo
│   ├── 10.10.0.0/20 # aplicações
│   ├── 10.10.16.0/20 # nós do GKE
│   └── 10.10.32.0/24 # proxies do balanceador
├── 10.20.0.0/16 # produção em outra região, reservado
├── 10.50.0.0/16 # serviços gerenciados, como o Cloud SQL
├── 10.100.0.0/14 # Pods
└── 10.200.0.0/16 # desenvolvimento
```

Reserve espaço **antes** de precisar. IP privado não custa nada, e renumerar uma rede viva custa um fim de semana.

## Faixas secundárias

Uma sub-rede pode ter faixas extras, usadas pelo GKE: uma para os **Pods**, outra para os **Services**.

```hcl sub-rede-gke.tf
resource "google_compute_subnetwork" "gke" {
  name                     = "loja-gke"
  region                   = "southamerica-east1"
  network                  = google_compute_network.loja.id
  ip_cidr_range            = "10.10.16.0/20"
  private_ip_google_access = true

  secondary_ip_range {
    range_name    = "pods"
    ip_cidr_range = "10.100.0.0/16"
  }

  secondary_ip_range {
    range_name    = "services"
    ip_cidr_range = "10.10.48.0/20"
  }
}

# reservada para os proxies dos balanceadores regionais
resource "google_compute_subnetwork" "proxies" {
  name          = "loja-proxies"
  region        = "southamerica-east1"
  network       = google_compute_network.loja.id
  ip_cidr_range = "10.10.32.0/24"
  purpose       = "REGIONAL_MANAGED_PROXY"
  role          = "ACTIVE"
}
```

A segunda sub-rede é a **proxy-only**. Os balanceadores de aplicação regionais e internos precisam de uma por região, e ela não pode ser usada para mais nada.

## Aumentar sem parar

```bash
gcloud compute networks subnets expand-ip-range loja-app \
  --region=southamerica-east1 --prefix-length=19
```

> [!atencao] É um caminho sem volta
>
> A faixa cresce, e nunca encolhe. Confira se o vizinho está livre antes de executar.

> [!nao] Usar 192.168.0.0/24 em tudo
>
> É a faixa do roteador de casa, da filial e do parceiro. No dia da VPN, nada se fala. Escolha faixas de `10.0.0.0/8` e **anote** quem usa o quê.

> [!dominio]
>
> Acabou o espaço em `10.0.0.0/8`? As sub-redes aceitam outras faixas privadas, como `100.64.0.0/10`, muito usada para Pods. Ela raramente aparece em escritórios, então quase nunca colide.
