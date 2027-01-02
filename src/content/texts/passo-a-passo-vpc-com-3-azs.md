> [!definicao]
>
> Este é o desenho de rede que a maioria dos sistemas em produção usa na AWS: **três camadas em três zonas de disponibilidade**. O código abaixo é completo. Copie, troque o nome e a faixa, e aplique.

> [!analogia] Três cozinhas iguais
>
> A Jandira vai abrir três lojas com a mesma planta: balcão na frente, cozinha no meio, estoque no fundo. Ninguém desenha três plantas. Desenha-se **uma**, e a obra é repetida em três ruas. Se faltar luz em uma rua, as outras duas continuam vendendo.

```animacao
tres-lojas-iguais-aws
```

## O desenho

```arvore
VPC-quitanda # 10.20.0.0/16
├── sa-east-1a
│   ├── pública # 10.20.0.0/24: balanceador e NAT
│   ├── aplicação # 10.20.16.0/20: contêineres e funções
│   └── dados # 10.20.8.0/24: banco, sem saída
├── sa-east-1b # as mesmas três: 10.20.1.0/24, 10.20.32.0/20 e 10.20.9.0/24
└── sa-east-1c # as mesmas três: 10.20.2.0/24, 10.20.48.0/20 e 10.20.10.0/24
```

Por que três zonas e não duas? Com duas, perder uma derruba metade da capacidade, e é preciso pagar 100% de sobra. Com três, perde-se um terço, e a sobra necessária é de 50%. Por que a faixa da aplicação é maior? [Porque é lá que tudo nasce](/conceitos/planejar-os-enderecos-na-aws).

## Passo 1: a rede e as nove sub-redes

A função `cidrsubnet` corta a faixa por conta própria. `cidrsubnet("10.20.0.0/16", 8, 1)` soma 8 à barra (/24) e pega o pedaço número 1: `10.20.1.0/24`. O `merge` junta as três camadas das três zonas num mapa só.

```hcl rede.tf
terraform {
  required_providers {
    aws = { source = "hashicorp/aws", version = "~> 6.0" }
  }
}

provider "aws" {
  region = "sa-east-1"
  default_tags { tags = { Projeto = "quitanda" } }
}

variable "nat_por_zona" { # true em produção; false em teste, com um NAT só
  type    = bool
  default = true
}

locals {
  faixa = "10.20.0.0/16"
  zonas = ["sa-east-1a", "sa-east-1b", "sa-east-1c"]
  nats  = toset(var.nat_por_zona ? local.zonas : [local.zonas[0]])

  subredes = merge([for i, z in local.zonas : {
    "publica-${z}" = { zona = z, faixa = cidrsubnet(local.faixa, 8, i) }     # /24
    "dados-${z}"   = { zona = z, faixa = cidrsubnet(local.faixa, 8, i + 8) } # /24
    "app-${z}"     = { zona = z, faixa = cidrsubnet(local.faixa, 4, i + 1) } # /20
  }]...)
}

resource "aws_vpc" "quitanda" {
  cidr_block           = local.faixa
  enable_dns_hostnames = true
  tags                 = { Name = "quitanda" }
}

resource "aws_subnet" "todas" {
  for_each          = local.subredes
  vpc_id            = aws_vpc.quitanda.id
  availability_zone = each.value.zona
  cidr_block        = each.value.faixa
  tags              = { Name = "quitanda-${each.key}" }
}
```

## Passo 2: o portão, os NATs e as rotas

```hcl rotas.tf
resource "aws_internet_gateway" "rua" {
  vpc_id = aws_vpc.quitanda.id
}

resource "aws_eip" "nat" {
  for_each = local.nats
  domain   = "vpc"
}

resource "aws_nat_gateway" "saida" {
  for_each      = local.nats
  subnet_id     = aws_subnet.todas["publica-${each.key}"].id
  allocation_id = aws_eip.nat[each.key].id
  depends_on    = [aws_internet_gateway.rua]
}

resource "aws_route_table" "todas" {
  for_each = toset(concat(["publica", "dados"], [for z in local.zonas : "app-${z}"]))
  vpc_id   = aws_vpc.quitanda.id
  tags     = { Name = "quitanda-${each.key}" }
}

resource "aws_route" "publica" {
  route_table_id         = aws_route_table.todas["publica"].id
  destination_cidr_block = "0.0.0.0/0"
  gateway_id             = aws_internet_gateway.rua.id
}

resource "aws_route" "app" { # a tabela de dados fica sem saída, de propósito
  for_each               = toset(local.zonas)
  route_table_id         = aws_route_table.todas["app-${each.key}"].id
  destination_cidr_block = "0.0.0.0/0"
  nat_gateway_id         = aws_nat_gateway.saida[var.nat_por_zona ? each.key : local.zonas[0]].id
}

resource "aws_route_table_association" "todas" {
  for_each       = local.subredes
  subnet_id      = aws_subnet.todas[each.key].id
  route_table_id = aws_route_table.todas[startswith(each.key, "app") ? each.key : split("-", each.key)[0]].id
}

resource "aws_vpc_endpoint" "s3" { # de graça: o S3 deixa de passar pelo NAT
  vpc_id          = aws_vpc.quitanda.id
  service_name    = "com.amazonaws.sa-east-1.s3"
  route_table_ids = [for nome, t in aws_route_table.todas : t.id if nome != "publica"]
}
```

## Passo 3: quem fala com quem

Um [security group](/conceitos/security-groups-e-network-acls-na-aws) por papel. Cada um cita o anterior pelo **nome**, nunca por endereço:

```hcl filtros.tf
resource "aws_security_group" "papel" {
  for_each    = toset(["alb", "app", "banco"])
  name        = "quitanda-${each.key}"
  description = "Quitanda, papel ${each.key}"
  vpc_id      = aws_vpc.quitanda.id
}

resource "aws_vpc_security_group_ingress_rule" "clientes" {
  security_group_id = aws_security_group.papel["alb"].id
  cidr_ipv4         = "0.0.0.0/0"
  ip_protocol       = "tcp"
  from_port         = 443
  to_port           = 443
}

resource "aws_vpc_security_group_ingress_rule" "interna" {
  for_each                     = { app = ["alb", 3000], banco = ["app", 5432] } # quem recebe = [de quem, porta]
  security_group_id            = aws_security_group.papel[each.key].id
  referenced_security_group_id = aws_security_group.papel[each.value[0]].id
  ip_protocol                  = "tcp"
  from_port                    = each.value[1]
  to_port                      = each.value[1]
}

resource "aws_vpc_security_group_egress_rule" "saida" {
  for_each          = toset(["alb", "app"]) # o banco não começa conversa
  security_group_id = aws_security_group.papel[each.key].id
  cidr_ipv4         = "0.0.0.0/0"
  ip_protocol       = "-1"
}
```

## Passo 4: aplicar e conferir

Num time, configure antes um [estado remoto](/conceitos/backend-local-e-remoto). A saída vem de um [emulador](/conceitos/emular-a-aws-no-computador-com-moto-e-localstack), que cria os registros e **não move pacotes**. Na AWS, os NATs levam um ou dois minutos.

```bash
terraform init
terraform apply
```

```text saída
Apply complete! Resources: 44 added, 0 changed, 0 destroyed.
```

Confira para onde vai a linha da internet em cada tabela. As três de aplicação devem ter NATs **diferentes**, e a de dados, `None`:

```bash
aws ec2 describe-route-tables --filters Name=tag:Projeto,Values=quitanda --output text --query \
  'sort_by(RouteTables[].{n:Tags[?Key==`"Name"`]|[0].Value, s:Routes[?DestinationCidrBlock==`"0.0.0.0/0"`]|[0]},&n)[].[n, s.GatewayId||s.NatGatewayId]'
```

```text saída
quitanda-app-sa-east-1a	nat-b7dc1ab7e469bb05f
quitanda-app-sa-east-1b	nat-659c60c468e88faae
quitanda-app-sa-east-1c	nat-b15678ed9dc671efb
quitanda-dados	None
quitanda-publica	igw-0a958cf11bb048099
```

## Quanto custa por mês

Produção, com três NATs e 200 GB de saída. Preços de São Paulo em 1º de janeiro de 2027:

```text Conta do mês
NAT Gateway, ligado    2.190 horas  US$    203,67
NAT Gateway, tráfego        200 GB  US$     18,60
Endereço IPv4 público  2.190 horas  US$     10,95
-------------------------------------------------
Total do mês                        US$    233,22
```

Em teste, aplique com `-var nat_por_zona=false`: com um NAT só e 50 GB, são US$ 76,19.

> [!atencao] Teste a queda antes dela
>
> Ninguém sabe se a rede aguenta perder uma zona até tentar. Com o sistema no ar em ambiente de teste, tire uma zona do balanceador e veja se as outras duas dão conta: [o zonal shift](/conceitos/sair-de-uma-az-com-zonal-shift-na-aws) faz isso com um comando e volta com outro. Para desmontar tudo, `terraform destroy`.
