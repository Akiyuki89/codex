> [!definicao]
>
> Um **Droplet privado** (*private Droplet*) nasce **sem endereço na internet**. O **NAT gateway** é a porta de saída da rede: as máquinas privadas usam o endereço dele para buscar coisas lá fora, e ninguém de fora consegue usá-lo para entrar.

> [!analogia] A caixa postal da empresa
>
> Os funcionários mandam cartas, e todas saem com o endereço da **portaria**. A resposta chega lá, e a portaria sabe para quem entregar. Uma carta de um estranho, sem ninguém ter escrito antes, não passa. Quem está de fora nunca sabe em que sala cada um trabalha.

```animacao
cartas-pela-portaria-digitalocean
```

## Quando vale a pena

| Máquina | Precisa de IP público? |
| --- | --- |
| Servidor web atrás de [balanceador](/conceitos/balanceadores-da-digitalocean) | Não |
| Trabalhador que consome uma fila | Não |
| Banco que você mesmo instalou | Não |
| Servidor único que atende visitas | Sim |

## Montar

```hcl privado.tf
resource "digitalocean_vpc_nat_gateway" "saida" {
  name   = "nat-quiosque"
  type   = "PUBLIC"
  region = "nyc3"
  size   = 1

  vpcs {
    vpc_uuid        = digitalocean_vpc.quiosque.id
    default_gateway = true
  }
}

resource "digitalocean_droplet" "api" {
  name              = "quiosque-api"
  region            = "nyc3"
  size              = "s-1vcpu-2gb"
  image             = "ubuntu-26-04-x64"
  vpc_uuid          = digitalocean_vpc.quiosque.id
  ssh_keys          = [data.digitalocean_ssh_key.minha.id]
  public_networking = false

  depends_on = [digitalocean_vpc_nat_gateway.saida]
}
```

Com o NAT como **saída padrão** da VPC, o Droplet privado já usa esse caminho. O `depends_on` garante que a saída exista antes: sem ela, um cloud-init que instala pacotes falha.

Droplets comuns, com IP público, também podem sair pelo NAT, mas aí é preciso trocar a rota dentro deles.

## Entrar em uma máquina sem endereço

O **bastion** é um Droplet pequeno, com IP público, que serve só de passagem. O SSH faz os dois saltos de uma vez:

```bash
ssh -J ana@203.0.113.10 ana@10.20.0.5
```

O **Droplet Console** do painel não funciona em Droplet privado. A **Recovery Console** funciona, porque não depende da rede.

## Preço do NAT gateway

Em 27/12/2026: US$ 40 por mês em cada unidade de tamanho, de 1 a 5. Cada unidade dá 2 Gbps e 100 GiB de saída por mês; o que passar custa US$ 0,01 por GiB.

## Limites

- Um NAT gateway atende **uma** VPC, e não fala IPv6.
- Você pode criar mais de um na mesma rede, mas só um é o padrão.
- Droplet privado e comum **não se convertem** um no outro. O caminho é [snapshot](/conceitos/snapshots-na-digitalocean) e Droplet novo.

> [!sim] Endereço fixo para parceiros
>
> O NAT gateway tem um IP público que não muda enquanto ele existir. Dez servidores saem com um número só, e é esse que você informa ao parceiro.

> [!nao] Pagar NAT para um servidor só
>
> Para um projeto pequeno, um Droplet comum com o [Cloud Firewall](/conceitos/cloud-firewalls) bem fechado protege bem e custa US$ 40 a menos por mês.

> [!atencao] Tirar o padrão sem pôr outro
>
> Se você desmarca o NAT padrão da VPC sem indicar um substituto, as máquinas que saem por ele ficam sem internet na hora. Crie o novo, marque-o como padrão e só então remova o velho.
