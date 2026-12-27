> [!definicao]
>
> O **Network Connectivity Center** (NCC) é um **hub** de rede gerenciado. Você liga a ele as suas VPCs, VPNs e circuitos, e ele distribui as rotas entre todos.

> [!analogia] Rotatória
>
> Ligar dez bairros dois a dois exige 45 ruas. Com uma **rotatória** no meio, cada bairro faz **uma** rua até ela, e todos se alcançam. Bairro novo? Mais uma rua, e pronto.

```animacao
rotatoria-de-redes
```

## A conta

| Redes | Ligações com peering | Ligações com o hub |
| --- | --- | --- |
| 3 | 3 | 3 |
| 5 | 10 | 5 |
| 10 | 45 | 10 |
| 30 | 435 | 30 |

## Montar

```hcl hub.tf
resource "google_network_connectivity_hub" "loja" {
  name            = "loja-hub"
  description     = "Centro das redes da Loja"
  preset_topology = "MESH"
}

resource "google_network_connectivity_spoke" "prod" {
  name     = "producao"
  location = "global"
  hub      = google_network_connectivity_hub.loja.id

  linked_vpc_network {
    uri = google_compute_network.loja.self_link

    # a faixa dos Pods não é anunciada para as outras redes
    exclude_export_ranges = ["10.100.0.0/14"]
  }
}
```

## Malha ou estrela

| Topologia | Quem fala com quem | Para |
| --- | --- | --- |
| **Malha** (`MESH`) | Todos com todos | Redes de confiança igual |
| **Estrela** (`STAR`) | O centro com todos. As pontas, só com o centro | Serviços comuns no centro, times isolados nas pontas |

A estrela é a forma natural de uma empresa: rede de serviços comuns no meio, produção e desenvolvimento nas pontas, **sem** se enxergarem.

## O que pode ser spoke

| Spoke | Liga |
| --- | --- |
| VPC | Uma rede do Google Cloud, até de outro projeto ou organização |
| Túneis de HA VPN | Escritórios e outras nuvens |
| Anexos de Interconnect | Circuitos físicos |
| Router appliance | Um roteador ou firewall de outro fabricante, em uma VM |

Com spokes híbridos, duas filiais podem conversar **entre si** usando a rede do Google como caminho, o que substitui um contrato de link entre elas.

```ramos
Quantas redes?
Duas, sem previsão de crescer -> VPC Peering
Um time central e muitos projetos -> Shared VPC
Várias redes, filiais ou outra nuvem -> Network Connectivity Center
```

> [!atencao] As faixas continuam não podendo repetir
>
> O hub troca rotas, não faz mágica. Para redes com faixas iguais, dá para excluir as repetidas da troca ou usar NAT privado, e as duas saídas dão trabalho.

> [!nao] Ligar tudo em malha por preguiça
>
> Um ambiente de teste comprometido passa a ter caminho até a produção. Conectar é fácil. Escolher **quem não se conecta** é o projeto.
