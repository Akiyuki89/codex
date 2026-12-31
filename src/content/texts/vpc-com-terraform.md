> [!definicao]
>
> A **VPC** é um pedaço de rede só seu. Dentro dela, **sub-redes** separam o que o mundo pode ver do que deve ficar escondido.

> [!analogia] O terreno da loja
>
> Você compra o terreno e divide: a **vitrine**, virada para a rua, e o **estoque**, sem porta para fora. O cliente entra pela vitrine. O funcionário do estoque sai pela porta dos fundos, mas ninguém entra por ela.

```animacao
vitrine-e-estoque-terraform
```

## O desenho

| Peça | Papel |
| --- | --- |
| VPC | O terreno: `10.0.0.0/16` |
| Sub-redes públicas | A vitrine, uma em cada zona |
| Sub-redes privadas | O estoque, uma em cada zona |
| Internet Gateway | A porta da rua |
| Tabela de rotas | A placa que diz por onde se sai |

## O código

```hcl main.tf
terraform {
  required_providers {
    aws = {
      source  = "hashicorp/aws"
      version = "~> 6.0"
    }
  }
}

locals {
  faixa = "10.0.0.0/16"
  zonas = ["sa-east-1a", "sa-east-1c"]
}

resource "aws_vpc" "loja" {
  cidr_block           = local.faixa
  enable_dns_hostnames = true
  tags                 = { Name = "loja" }
}

resource "aws_internet_gateway" "loja" {
  vpc_id = aws_vpc.loja.id
  tags   = { Name = "loja" }
}

resource "aws_subnet" "publica" {
  count = length(local.zonas)

  vpc_id                  = aws_vpc.loja.id
  availability_zone       = local.zonas[count.index]
  cidr_block              = cidrsubnet(local.faixa, 8, count.index)
  map_public_ip_on_launch = true
  tags                    = { Name = "publica-${count.index + 1}" }
}

resource "aws_subnet" "privada" {
  count = length(local.zonas)

  vpc_id            = aws_vpc.loja.id
  availability_zone = local.zonas[count.index]
  cidr_block        = cidrsubnet(local.faixa, 8, count.index + 10)
  tags              = { Name = "privada-${count.index + 1}" }
}

resource "aws_route_table" "publica" {
  vpc_id = aws_vpc.loja.id

  route {
    cidr_block = "0.0.0.0/0"
    gateway_id = aws_internet_gateway.loja.id
  }
  tags = { Name = "publica" }
}

resource "aws_route_table_association" "publica" {
  count = length(local.zonas)

  subnet_id      = aws_subnet.publica[count.index].id
  route_table_id = aws_route_table.publica.id
}

output "sub_redes" {
  value = {
    for s in concat(aws_subnet.publica, aws_subnet.privada) :
    s.tags.Name => "${s.cidr_block} em ${s.availability_zone}"
  }
}
```

```text terraform apply
Apply complete! Resources: 9 added, 0 changed, 0 destroyed.
Outputs:
sub_redes = {
  "privada-1" = "10.0.10.0/24 em sa-east-1a"
  "privada-2" = "10.0.11.0/24 em sa-east-1c"
  "publica-1" = "10.0.0.0/24 em sa-east-1a"
  "publica-2" = "10.0.1.0/24 em sa-east-1c"
}
```

O que torna uma sub-rede **pública** é só a última peça: a ligação com a tabela que tem rota para a rua. As privadas ficam com a tabela padrão, que só conhece a própria rede.

## A saída do estoque

Um servidor privado que precisa baixar atualizações usa um **NAT Gateway**: sai, e ninguém entra.

```hcl exemplo
resource "aws_eip" "nat" {
  domain = "vpc"
}

resource "aws_nat_gateway" "loja" {
  allocation_id = aws_eip.nat.id
  subnet_id     = aws_subnet.publica[0].id
}
```

Ele cobra **por hora**, mesmo parado, e por gigabyte. Em um projeto de estudo, costuma ser a maior linha da conta. Alternativas:

```ramos
O que o servidor privado precisa acessar?
Só S3 ou DynamoDB -> Gateway endpoint, sem custo
Outros serviços da AWS -> Interface endpoint, pago por hora
A internet inteira -> NAT Gateway
Nada -> Não crie saída
```

## Pronto ou feito à mão?

O módulo `terraform-aws-modules/vpc/aws` faz tudo isto e muito mais. Escreva à mão uma vez, para entender. Depois, use o que o time preferir.

> [!sim] Planeje as faixas antes
>
> Redes com a mesma faixa não se ligam. Dê `10.0`, `10.1`, `10.2` para ambientes diferentes, desde o começo.

> [!nao] Uma zona só para economizar
>
> Bancos gerenciados e balanceadores exigem duas. E refazer a rede depois recria quase tudo.

> [!atencao] Sub-rede não custa nada
>
> VPC, sub-redes, tabelas e Internet Gateway são grátis. O que se paga é NAT, endereço IPv4 público e tráfego.
