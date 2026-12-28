> [!definicao]
>
> Uma **VPC** (*Virtual Private Cloud*, nuvem privada virtual) é uma **rede privada** só sua, dentro de uma **região**. Os recursos que estão nela conversam por **endereços internos**, que ninguém na internet consegue alcançar.

> [!analogia] A vila com rua interna
>
> Em uma vila fechada, as casas têm uma **rua interna**. Dá para levar um bolo à vizinha sem sair para a avenida. Quem passa na avenida não vê essa rua nem sabe os números das casas. A avenida é a internet; a rua interna é a VPC.

```animacao
rua-interna-da-vila-digitalocean
```

## Por que usar

- **Segurança**: o banco fica na rua interna, sem porta para a avenida.
- **Custo**: o tráfego dentro da VPC não conta na franquia.
- **Organização**: uma VPC para produção e outra para testes, uma sem enxergar a outra.

Toda região em que você cria algo já tem uma VPC padrão. Criar a sua, com nome e faixa escolhidos, evita dor de cabeça depois.

## A faixa de endereços

A VPC precisa de uma **faixa** (*CIDR*), como `10.30.0.0/20`. O número depois da barra diz o tamanho: quanto **menor**, mais endereços.

| Faixa | Endereços | Para |
| --- | --- | --- |
| `/24` | 256 | Um laboratório |
| `/20` | 4.096 | Um projeto comum |
| `/16` | 65.536 | Muita coisa, e o teto da VPC é de 10.000 recursos |

Alguns endereços de cada rede ficam reservados para uso interno.

## Criar

```hcl vpc.tf
resource "digitalocean_vpc" "producao" {
  name        = "quiosque-producao"
  region      = "nyc3"
  ip_range    = "10.30.0.0/20"
  description = "Rede de produção do quiosque"
}
```

```bash
doctl vpcs create --name quiosque-producao --region nyc3 --ip-range 10.30.0.0/20
doctl vpcs list
```

Depois, cada recurso aponta para ela: `vpc_uuid` no Droplet, no balanceador e no cluster, e `private_network_uuid` no banco.

## O que muda de rede depois

| Recurso | Dá para mudar de VPC? |
| --- | --- |
| Droplet | Sim, criando outro a partir de um [snapshot](/conceitos/snapshots-na-digitalocean) |
| Banco gerenciado | Sim, na aba Settings |
| Cluster DOKS | Não |
| Balanceador | Não |
| NAT gateway | Não |

Spaces e Volumes não ficam em VPC.

## Limites que surpreendem

- Uma VPC **não atravessa regiões**. Para ligar duas, use [peering](/conceitos/vpc-peering-na-digitalocean).
- Cada recurso fica em **uma** VPC só.
- Algumas faixas são proibidas. `10.244.0.0/16`, `10.245.0.0/16`, `10.246.0.0/24` e `10.229.0.0/16` valem para todas as regiões, e cada região reserva mais uma, como `10.17.0.0/16` em `nyc3`.
- Não há IPv6 dentro da VPC.
- Dividir a VPC em **sub-redes** (*subnets*) está em prévia pública e só pela API (conferido em 27/12/2026).

> [!sim] Planeje como quem numera ruas
>
> Anote uma faixa diferente para cada ambiente e região: produção `10.30.0.0/20`, testes `10.31.0.0/20`. Um dia você pode querer ligar as duas.

> [!nao] Confiar só na rua interna
>
> Estar na mesma VPC não quer dizer que todos podem tudo. Se um Droplet for invadido, ele enxerga os vizinhos. Use [Cloud Firewalls](/conceitos/cloud-firewalls) também entre os seus.

> [!atencao] O endereço errado na configuração
>
> Muita gente liga o programa ao banco pelo endereço público, sem perceber. Funciona, mas o caminho dá a volta pela internet. Use o endereço que começa com `private-` nos bancos e o IP `10.x` nos Droplets.
