> [!definicao]
>
> O **Cloud NAT** deixa máquinas **sem IP externo** iniciarem conexões para a internet, usando um endereço compartilhado. Quem está fora não consegue iniciar conexão com elas.

> [!analogia] O ramal da empresa
>
> Você liga do seu ramal, e quem atende vê só o **número geral** da empresa. Quem liga de volta para o número geral não cai na sua mesa.
>
> O NAT é a central telefônica: junta muitos ramais em um número e lembra quem fez cada ligação.

```animacao
ramal-da-empresa
```

## IP externo ou NAT

| | IP externo na VM | Cloud NAT |
| --- | --- | --- |
| A VM sai para a internet | Sim | Sim |
| A internet tenta entrar | **Pode tentar** | Não consegue |
| Endereço que o mundo vê | Um por VM | Um para muitas |
| Quando usar | Quase nunca | Padrão |

Para **receber** visitas da internet, o caminho é o [balanceador](/conceitos/load-balancing-no-gcp), não um IP na máquina.

## Criar

```hcl nat.tf
resource "google_compute_router" "sp" {
  name    = "loja-router-sp"
  region  = "southamerica-east1"
  network = google_compute_network.loja.id
}

# endereço fixo: o parceiro libera este IP no firewall dele
resource "google_compute_address" "nat" {
  name   = "loja-nat-sp"
  region = "southamerica-east1"
}

resource "google_compute_router_nat" "sp" {
  name   = "loja-nat-sp"
  router = google_compute_router.sp.name
  region = google_compute_router.sp.region

  nat_ip_allocate_option = "MANUAL_ONLY"
  nat_ips                = [google_compute_address.nat.self_link]

  source_subnetwork_ip_ranges_to_nat = "ALL_SUBNETWORKS_ALL_IP_RANGES"

  # cada VM ganha mais portas quando precisa
  enable_dynamic_port_allocation = true
  min_ports_per_vm               = 64
  max_ports_per_vm               = 4096

  # sem portas iguais reservadas por destino: exigência da alocação dinâmica
  enable_endpoint_independent_mapping = false

  log_config {
    enable = true
    filter = "ERRORS_ONLY"
  }
}
```

O **Cloud Router** aparece aqui só como dono da configuração. O trabalho de verdade dele é trocar rotas com outras redes, em [VPN e Interconnect](/conceitos/cloud-vpn-e-interconnect).

## Por que as conexões começam a falhar

Cada IP do NAT tem 64.512 portas para TCP. Cada conexão **para o mesmo destino** gasta uma. Uma aplicação que abre uma conexão nova por requisição esgota as dela, e o sintoma é traiçoeiro: *às vezes* dá timeout.

**Timeout só de vez em quando**

```fluxo
Ver se os descartes do NAT estão subindo
Reaproveitar conexões no código
Ligar a alocação dinâmica de portas
Acrescentar outro IP ao NAT
```

> [!sim] Reaproveite a conexão
>
> Abrir e fechar a cada chamada é como desligar e ligar de novo a cada frase. Um *pool* de conexões no código resolve mais que qualquer ajuste no NAT.

## Quanto custa

São Paulo cobra cerca de **0,045 dólar por hora** de gateway, com um valor menor para poucas VMs, mais **0,045 dólar por GB** que passa, somado à saída normal para a internet.

> [!nao] Baixar gigabytes do Cloud Storage pelo NAT
>
> O tráfego para as APIs do Google não precisa passar por ele. Ligue o [Private Google Access](/conceitos/private-google-access), que não cobra processamento.

> [!dominio]
>
> O NAT é **regional** e cobre as sub-redes daquela região. Ele não é um aparelho: cada máquina física traduz o endereço ali mesmo. Por isso não existe "NAT na zona a" para cair, nem NAT pequeno demais em banda.
