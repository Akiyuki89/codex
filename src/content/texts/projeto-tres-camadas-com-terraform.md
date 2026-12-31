> [!definicao]
>
> Uma **aplicação em três camadas** separa quem recebe (o balanceador), quem pensa (a aplicação) e quem guarda (o banco). Cada camada só conversa com a do lado.

> [!analogia] O balcão do cartório antigo
>
> O cliente fala com o **atendente**. O atendente pede ao **escrevente**. Só o escrevente abre o **arquivo**. O cliente nunca passa do balcão, e o arquivo nunca vai até a rua.

```animacao
balcao-escrevente-arquivo-terraform
```

## O desenho

```arvore
loja/
  main.tf  # liga os módulos
  tests/
    seguranca.tftest.hcl
  modulos/
    rede/
      main.tf
    seguranca/
      main.tf
    dados/
      main.tf
```

## O módulo de rede

```hcl modulos/rede/main.tf
variable "faixa" {
  type = string
}

variable "zonas" {
  type = list(string)
}

resource "aws_vpc" "esta" {
  cidr_block = var.faixa
}

resource "aws_internet_gateway" "esta" {
  vpc_id = aws_vpc.esta.id
}

resource "aws_subnet" "esta" {
  for_each = merge([
    for i, nome in ["publica", "aplicacao", "dados"] : {
      for j, zona in var.zonas : "${nome}-${j + 1}" => {
        camada = nome
        zona   = zona
        faixa  = cidrsubnet(var.faixa, 8, i * 10 + j)
      }
    }
  ]...)

  vpc_id            = aws_vpc.esta.id
  availability_zone = each.value.zona
  cidr_block        = each.value.faixa
  tags              = { Name = each.key, camada = each.value.camada }
}

resource "aws_route_table" "publica" {
  vpc_id = aws_vpc.esta.id
  route {
    cidr_block = "0.0.0.0/0"
    gateway_id = aws_internet_gateway.esta.id
  }
}

resource "aws_route_table_association" "publica" {
  for_each = { for k, s in aws_subnet.esta : k => s if startswith(k, "publica") }

  subnet_id      = each.value.id
  route_table_id = aws_route_table.publica.id
}

output "vpc_id" {
  value = aws_vpc.esta.id
}

output "sub_redes" {
  value = {
    for camada in ["publica", "aplicacao", "dados"] :
    camada => [for k, s in aws_subnet.esta : s.id if startswith(k, camada)]
  }
}
```

O `merge([...]...)` monta as seis sub-redes a partir de duas listas. Os três pontos abrem a lista de mapas para o `merge`.

## O módulo de segurança

```hcl modulos/seguranca/main.tf
variable "vpc_id" {
  type = string
}

locals {
  caminho = {
    entrada   = { de = null, porta = 443 }
    aplicacao = { de = "entrada", porta = 8080 }
    dados     = { de = "aplicacao", porta = 5432 }
  }
}

resource "aws_security_group" "este" {
  for_each = local.caminho

  name        = "loja-${each.key}"
  description = "Camada ${each.key}"
  vpc_id      = var.vpc_id
}

resource "aws_vpc_security_group_ingress_rule" "este" {
  for_each = local.caminho

  security_group_id            = aws_security_group.este[each.key].id
  description                  = each.value.de == null ? "Internet" : "Da camada ${each.value.de}"
  cidr_ipv4                    = each.value.de == null ? "0.0.0.0/0" : null
  referenced_security_group_id = each.value.de == null ? null : aws_security_group.este[each.value.de].id
  ip_protocol                  = "tcp"
  from_port                    = each.value.porta
  to_port                      = each.value.porta
}

output "grupos" {
  value = { for k, g in aws_security_group.este : k => g.id }
}

output "abertos_para_o_mundo" {
  value = [for k, r in aws_vpc_security_group_ingress_rule.este : k if r.cidr_ipv4 == "0.0.0.0/0"]
}
```

A tabela `caminho` **é** a arquitetura: três linhas que dizem quem fala com quem.

## O módulo de dados

```hcl modulos/dados/main.tf
variable "sub_redes" {
  type = list(string)
}

variable "grupo" {
  type = string
}

resource "aws_db_subnet_group" "este" {
  name       = "loja"
  subnet_ids = var.sub_redes
}

resource "aws_db_instance" "este" {
  identifier                  = "loja"
  engine                      = "postgres"
  engine_version              = "17"
  instance_class              = "db.t4g.micro"
  allocated_storage           = 20
  storage_encrypted           = true
  username                    = "loja"
  manage_master_user_password = true
  db_subnet_group_name        = aws_db_subnet_group.este.name
  vpc_security_group_ids      = [var.grupo]
  publicly_accessible         = false
  final_snapshot_identifier   = "loja-final"
}

output "endereco" {
  value = aws_db_instance.este.address
}
```

## A raiz

```hcl main.tf
terraform {
  required_providers {
    aws = {
      source  = "hashicorp/aws"
      version = "~> 6.0"
    }
  }
}

module "rede" {
  source = "./modulos/rede"
  faixa  = "10.0.0.0/16"
  zonas  = ["sa-east-1a", "sa-east-1c"]
}

module "seguranca" {
  source = "./modulos/seguranca"
  vpc_id = module.rede.vpc_id
}

module "dados" {
  source    = "./modulos/dados"
  sub_redes = module.rede.sub_redes["dados"]
  grupo     = module.seguranca.grupos["dados"]
}

output "sub_redes_por_camada" {
  value = { for k, v in module.rede.sub_redes : k => length(v) }
}

output "abertos_para_o_mundo" {
  value = module.seguranca.abertos_para_o_mundo
}
```

Quem chega ao projeto lê estas quarenta linhas e entende o sistema.

```text terraform apply
Apply complete! Resources: 19 added, 0 changed, 0 destroyed.
Outputs:
abertos_para_o_mundo = [
  "entrada",
]
sub_redes_por_camada = {
  "aplicacao" = 2
  "dados" = 2
  "publica" = 2
}
```

## O teste da arquitetura

```hcl tests/seguranca.tftest.hcl
mock_provider "aws" {}

run "so_a_entrada_e_publica" {
  command = plan

  assert {
    condition     = output.abertos_para_o_mundo == ["entrada"]
    error_message = "Aberto para o mundo: ${join(", ", output.abertos_para_o_mundo)}"
  }
}
```

```text terraform test
tests/seguranca.tftest.hcl... in progress
  run "so_a_entrada_e_publica"... pass
tests/seguranca.tftest.hcl... tearing down
tests/seguranca.tftest.hcl... pass
Success! 1 passed, 0 failed.
```

Se um dia alguém abrir o banco, este teste quebra **antes** do merge.

## A camada que falta

A aplicação entra entre as duas: um [balanceador](/conceitos/load-balancer-com-terraform) nas sub-redes públicas e contêineres nas de aplicação. É o [próximo projeto](/conceitos/projeto-conteineres-com-terraform).

## Antes de chamar de produção

- [ ] `multi_az` e `deletion_protection` no banco
- [ ] [Estado remoto](/conceitos/backend-s3-do-terraform), com dados separados do resto
- [ ] Alarmes de disco e de erro
- [ ] Um [workflow](/conceitos/terraform-no-github-actions) com aprovação

> [!nao] Pôr a aplicação na sub-rede pública “porque é mais simples”
>
> Ela ganha um endereço na internet sem precisar. Só o balanceador deve ficar na vitrine.

> [!atencao] O custo do desenho
>
> Rede e grupos são grátis. Pagam-se o balanceador, o banco e, se houver, o NAT, por hora, mesmo sem nenhuma visita. Destrua o laboratório ao terminar.
