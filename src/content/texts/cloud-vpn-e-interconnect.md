> [!definicao]
>
> O **Cloud VPN** liga a sua rede ao Google Cloud por um túnel **cifrado pela internet**. O **Cloud Interconnect** faz a mesma ligação por um **circuito físico**, sem passar pela internet pública.

> [!analogia] Carro blindado ou estrada particular
>
> A **VPN** é um carro blindado na avenida: ninguém vê o que vai dentro, mas ele pega o trânsito de todo mundo. O **Interconnect** é uma **estrada particular**: sem trânsito, larga e cara de construir.

```animacao
dois-tuneis-gcp
```

## Escolher

| | HA VPN | Partner Interconnect | Dedicated Interconnect |
| --- | --- | --- | --- |
| Caminho | Internet, cifrado | Pela rede de uma operadora | Cabo seu até o Google |
| Banda | Até cerca de 3 Gbps por túnel | De 50 Mbps a 50 Gbps | A partir de 10 Gbps por circuito |
| Prazo | Horas | Dias ou semanas | Semanas ou meses |
| Cifrado? | Sempre | Você decide | Você decide |
| Para | Começar, filiais, reserva | A maioria das empresas grandes | Muito volume |

```ramos
O que você precisa?
Ligar um escritório esta semana -> HA VPN
Copiar terabytes todo dia -> Interconnect
Atraso estável para um sistema sensível -> Interconnect
Um plano B para o Interconnect -> HA VPN
```

## Uma HA VPN completa

Ela tem **duas interfaces**, em equipamentos separados do Google. Dois túneis, um em cada, dão a garantia de 99,99%.

```hcl vpn.tf
resource "google_compute_ha_vpn_gateway" "loja" {
  name    = "loja-vpn"
  region  = "southamerica-east1"
  network = google_compute_network.loja.id
}

# o equipamento do escritório, com dois IPs públicos
resource "google_compute_external_vpn_gateway" "matriz" {
  name            = "matriz"
  redundancy_type = "TWO_IPS_REDUNDANCY"

  interface {
    id         = 0
    ip_address = "203.0.113.10"
  }
  interface {
    id         = 1
    ip_address = "203.0.113.11"
  }
}

resource "google_compute_router" "vpn" {
  name    = "loja-router-vpn"
  region  = "southamerica-east1"
  network = google_compute_network.loja.id

  bgp {
    asn = 64514
  }
}

variable "chave_vpn" {
  type      = string
  sensitive = true
  ephemeral = true
}

resource "google_compute_vpn_tunnel" "matriz" {
  count = 2

  name                            = "matriz-${count.index}"
  region                          = "southamerica-east1"
  vpn_gateway                     = google_compute_ha_vpn_gateway.loja.id
  vpn_gateway_interface           = count.index
  peer_external_gateway           = google_compute_external_vpn_gateway.matriz.id
  peer_external_gateway_interface = count.index
  router                          = google_compute_router.vpn.id

  # argumento somente de escrita: a chave não fica no estado
  shared_secret_wo         = var.chave_vpn
  shared_secret_wo_version = 1
}

resource "google_compute_router_interface" "matriz" {
  count = 2

  name       = "matriz-${count.index}"
  router     = google_compute_router.vpn.name
  region     = "southamerica-east1"
  ip_range   = "169.254.${count.index}.1/30"
  vpn_tunnel = google_compute_vpn_tunnel.matriz[count.index].name
}

resource "google_compute_router_peer" "matriz" {
  count = 2

  name            = "matriz-${count.index}"
  router          = google_compute_router.vpn.name
  region          = "southamerica-east1"
  peer_ip_address = "169.254.${count.index}.2"
  peer_asn        = 64515
  interface       = google_compute_router_interface.matriz[count.index].name
}
```

## O que é o BGP nessa história

**BGP** é o idioma com que dois roteadores contam um ao outro: "para chegar em `10.50.0.0/16`, venha por mim". Ele atualiza sozinho. Se um túnel morre, as rotas dele somem, e o tráfego segue pelo outro sem ninguém acordar de madrugada.

O **ASN** é o número de identidade de cada lado. Use a faixa privada, de 64512 a 65534, com números **diferentes** nas duas pontas.

> [!atencao] Existe a Classic VPN
>
> Ela tem um túnel só, sem BGP e com garantia de 99,9%. Tutoriais antigos ainda a mostram. Para algo novo, use a HA VPN.

## O outro lado também conta

- Dois túneis que chegam ao **mesmo** roteador do escritório caem juntos.
- Dois circuitos de Interconnect no **mesmo prédio** caem juntos. A garantia de 99,99% exige locais e regiões diferentes.
- As faixas do escritório não podem repetir as da nuvem.

> [!dominio]
>
> Dá para passar a HA VPN **por dentro** do Interconnect. Você ganha a banda do circuito e a cifra da VPN. Outra opção é o **MACsec**, que cifra o cabo entre os roteadores. Normas do setor financeiro costumam pedir um dos dois.
