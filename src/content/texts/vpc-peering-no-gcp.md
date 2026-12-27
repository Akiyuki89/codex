> [!definicao]
>
> O **VPC Network Peering** liga duas redes VPC de modo que as máquinas das duas conversem por **IP interno**, mesmo em projetos ou empresas diferentes.

> [!analogia] Uma porta entre dois apartamentos
>
> Vizinhos decidem abrir uma porta na parede. **Os dois** precisam concordar. A porta liga só esses dois: se o segundo abrir outra porta com o terceiro, o primeiro **não** ganha passagem para lá.

```animacao
porta-entre-vizinhos
```

## Criar os dois lados

```hcl peering.tf
resource "google_compute_network" "parceira" {
  name                    = "analise-vpc"
  auto_create_subnetworks = false
}

resource "google_compute_network_peering" "ida" {
  name         = "loja-para-analise"
  network      = google_compute_network.loja.self_link
  peer_network = google_compute_network.parceira.self_link
}

resource "google_compute_network_peering" "volta" {
  name         = "analise-para-loja"
  network      = google_compute_network.parceira.self_link
  peer_network = google_compute_network.loja.self_link
}
```

Enquanto só um lado existe, o estado fica `INACTIVE`. Com os dois, muda para `ACTIVE`.

## Os três limites

| Limite | O que acontece | Saída |
| --- | --- | --- |
| **Faixas repetidas** | A ligação é recusada | Planejar os IPs, ou usar [PSC](/conceitos/private-service-connect) |
| **Não é transitivo** | A não alcança C passando por B | [Network Connectivity Center](/conceitos/network-connectivity-center) |
| **Tags não atravessam** | A regra que aponta para uma tag da outra rede não vale | Regra por faixa de IP |

> [!atencao] O firewall continua valendo
>
> Peering abre o **caminho**, não a porta. Cada rede ainda nega entradas por padrão. "Fiz o peering e o ping não vai" quase sempre é isto.

## Quando não usar

Com 3 redes, são 3 ligações. Com 10, são **45**. A conta cresce depressa, porque cada par precisa da sua.

> [!nao] Peering com um fornecedor para usar uma API
>
> Ele passa a ver as rotas de todas as suas sub-redes. Para consumir **um** serviço, o Private Service Connect mostra só ele.

> [!dominio]
>
> O peering troca também rotas personalizadas, se você ligar `export_custom_routes` de um lado e `import_custom_routes` do outro. É assim que uma rede ligada por peering alcança o escritório pela VPN da vizinha. Note que isso é rota **exportada de propósito**, e não transitividade automática.
