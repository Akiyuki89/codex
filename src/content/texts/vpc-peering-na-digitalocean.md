> [!definicao]
>
> **VPC peering** é uma **ligação privada** entre duas redes suas. Depois dela, um Droplet em Nova York fala com um banco em Frankfurt pelo **endereço interno**, sem passar pela internet pública.

> [!analogia] A ponte entre duas ilhas
>
> Cada ilha tem as próprias ruas. A **ponte** liga uma à outra, e os moradores passam sem pegar o barco público. Só há um problema: se as duas ilhas tiverem uma “Rua 5, casa 10”, o carteiro não sabe onde entregar. As ruas precisam ter nomes diferentes.

```animacao
ponte-entre-ilhas-digitalocean
```

## Criar a ponte

```hcl peering.tf
resource "digitalocean_vpc" "ny" {
  name     = "quiosque-ny"
  region   = "nyc3"
  ip_range = "10.30.0.0/20"
}

resource "digitalocean_vpc" "frankfurt" {
  name     = "quiosque-fra"
  region   = "fra1"
  ip_range = "10.40.0.0/20"
}

resource "digitalocean_vpc_peering" "ponte" {
  name = "ny-frankfurt"
  vpc_ids = [
    digitalocean_vpc.ny.id,
    digitalocean_vpc.frankfurt.id,
  ]
}
```

```bash
doctl vpcs peerings create ny-frankfurt --vpc-ids ID_DA_VPC_1,ID_DA_VPC_2 --wait
doctl vpcs peerings list
```

## Detalhes que travam a primeira vez

- **Droplet que já existia** precisa reiniciar a rede para aprender o caminho novo. Os privados aprendem sozinhos.
- **Nó do DOKS** criado antes da primeira ponte precisa ser reciclado.
- **Firewall** continua valendo. A ponte abre a rua; a porta ainda é sua. Libere a faixa da outra rede.
- A região `blr1` não faz peering com outras regiões.

## A ponte não é um corredor

A ilha A está ligada à B, e a B à C. Isso não liga A com C: cada par precisa da própria ponte. Com quatro redes que falam entre si, já são seis.

## Preço

Em 27/12/2026: sem custo entre VPCs no mesmo datacenter e US$ 0,01 por GiB entre datacenters.

## Ligar com o que está fora

| Precisa ligar com | Caminho |
| --- | --- |
| Outra VPC sua | Peering |
| AWS, Google, Azure ou escritório, por linha privada | **Partner Network Connect** |
| O mesmo, com orçamento pequeno | VPN em um Droplet, com WireGuard |

O **Partner Network Connect** usa a rede de um parceiro para ligar a sua VPC a outro lugar, sem internet pública. Custa de US$ 840 a US$ 3.850 por mês, conforme a banda, fora o que o parceiro cobra. É para empresa com volume alto e regra que exige isso.

Também existe a versão gratuita com trabalho seu: um Droplet com **WireGuard** cria um túnel cifrado pela internet. Você cuida das atualizações e da queda dele.

> [!sim] Um uso clássico
>
> Deixar uma réplica do banco em outra região, alimentada pela ponte. É a base da [recuperação de desastre](/conceitos/recuperacao-de-desastre-na-digitalocean).

> [!nao] Juntar testes e produção
>
> Se as duas redes foram separadas de propósito, a ponte desfaz a proteção. Copie dados de produção para testes por arquivo, já sem dados pessoais.

> [!atencao] A velocidade da luz não muda
>
> A ponte é privada, não mágica. Entre Nova York e Frankfurt são milhares de quilômetros, e cada ida e volta leva dezenas de milissegundos. Um programa que faz 50 consultas ao banco por página fica lento. Deixe programa e banco na mesma região.
