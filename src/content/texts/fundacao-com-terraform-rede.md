> [!definicao]
>
> Uma **VPC** é uma rede só sua dentro da nuvem. Ela é cortada em **sub-redes**, e cada sub-rede fica numa **zona**, que é um conjunto de prédios separado dos outros. A **rota** diz para onde o tráfego de cada sub-rede pode ir.

> [!analogia] As carteiras numeradas
>
> Na sala de aula, cada aluno tem o **número** da sua carteira. Bia é a 2. Se Ana, a 1, muda de escola, a carteira 1 fica vazia e Bia continua na 2. Numa sala sem números, todo mundo anda uma carteira para a frente, e a turma inteira troca de lugar por causa de uma pessoa.

```animacao
carteiras-numeradas-terraform
```

## O contrato

```hcl modulos/rede/contrato.tf
terraform {
  required_version = ">= 1.17"
  required_providers {
    aws = {
      source  = "hashicorp/aws"
      version = "~> 6.75"
    }
  }
}

variable "nome" {
  type        = string
  description = "Prefixo de tudo, como ipe-producao"
  validation {
    condition     = can(regex("^[a-z][a-z0-9-]{2,20}$", var.nome))
    error_message = "Use de 3 a 21 letras minúsculas, números e hífen."
  }
}

variable "faixa" {
  type        = string
  description = "Os endereços da rede inteira, um /16"
  validation {
    condition     = can(cidrnetmask(var.faixa)) && endswith(var.faixa, "/16")
    error_message = "A faixa precisa ser um /16, como 10.20.0.0/16."
  }
}

variable "zonas" {
  type        = map(number)
  description = "Zona e o número dela. O número escolhe os endereços e nunca muda"
  validation {
    condition     = length(var.zonas) >= 2
    error_message = "Uma zona só não aguenta a queda de um prédio. Use duas ou mais."
  }
  validation {
    condition     = length(distinct(values(var.zonas))) == length(var.zonas) && alltrue([for n in values(var.zonas) : n >= 0 && n <= 3])
    error_message = "Cada zona precisa de um número próprio, de 0 a 3."
  }
}

variable "nat_por_zona" {
  type        = bool
  description = "Verdadeiro cria uma saída por zona. Falso usa uma só, mais barata"
}

output "contrato" {
  description = "O que as outras camadas podem saber da rede"
  value = {
    versao           = 1
    vpc              = aws_vpc.esta.id
    redes_publicas   = values(aws_subnet.publica)[*].id
    redes_aplicacao  = values(aws_subnet.aplicacao)[*].id
    redes_dados      = values(aws_subnet.dados)[*].id
    faixas_aplicacao = values(aws_subnet.aplicacao)[*].cidr_block
  }
}
```

Repare no tipo de `zonas`. O natural seria uma lista: `["sa-east-1a", "sa-east-1b"]`. A posição na lista viraria o número, e tirar a primeira zona **renumeraria** as outras. Endereço de sub-rede não se edita: o Terraform apagaria e criaria tudo de novo, com o banco dentro. Com um mapa, o número é escrito por você e não depende da ordem.

O `output` devolve um objeto só, com `versao`. É ele que a camada publica.

## A construção

```hcl modulos/rede/main.tf
locals {
  zona_do_nat = var.nat_por_zona ? var.zonas : { for z, n in var.zonas : z => n if n == min(values(var.zonas)...) }
}

resource "aws_vpc" "esta" {
  cidr_block           = var.faixa
  enable_dns_support   = true
  enable_dns_hostnames = true
  tags                 = { Name = var.nome }
}

# O grupo que nasce com a rede fica sem regra nenhuma: quem o usar por engano não fala com ninguém.
resource "aws_default_security_group" "vazio" {
  vpc_id = aws_vpc.esta.id
  # As listas vazias são de propósito: sem elas, uma regra posta à mão não apareceria no plano.
  ingress = []
  egress  = []
  tags    = { Name = "${var.nome}-nao-use" }
}

# Um /16 cortado em 16 pedaços: 0 a 3 público, 4 a 7 aplicação, 8 a 11 dados, 12 a 15 de reserva.
resource "aws_subnet" "publica" {
  for_each          = var.zonas
  vpc_id            = aws_vpc.esta.id
  availability_zone = each.key
  cidr_block        = cidrsubnet(var.faixa, 4, each.value)
  tags              = { Name = "${var.nome}-publica-${each.key}" }
}

resource "aws_subnet" "aplicacao" {
  for_each          = var.zonas
  vpc_id            = aws_vpc.esta.id
  availability_zone = each.key
  cidr_block        = cidrsubnet(var.faixa, 4, 4 + each.value)
  tags              = { Name = "${var.nome}-aplicacao-${each.key}" }
}

resource "aws_subnet" "dados" {
  for_each          = var.zonas
  vpc_id            = aws_vpc.esta.id
  availability_zone = each.key
  cidr_block        = cidrsubnet(var.faixa, 4, 8 + each.value)
  tags              = { Name = "${var.nome}-dados-${each.key}" }
}

resource "aws_internet_gateway" "este" {
  vpc_id = aws_vpc.esta.id
  tags   = { Name = var.nome }
}

resource "aws_eip" "nat" {
  for_each = local.zona_do_nat
  domain   = "vpc"
  tags     = { Name = "${var.nome}-nat-${each.key}" }
}

resource "aws_nat_gateway" "este" {
  for_each      = local.zona_do_nat
  allocation_id = aws_eip.nat[each.key].id
  subnet_id     = aws_subnet.publica[each.key].id
  tags          = { Name = "${var.nome}-${each.key}" }
  depends_on    = [aws_internet_gateway.este]
}

resource "aws_route_table" "publica" {
  vpc_id = aws_vpc.esta.id
  tags   = { Name = "${var.nome}-publica" }
}

resource "aws_route" "publica_para_fora" {
  route_table_id         = aws_route_table.publica.id
  destination_cidr_block = "0.0.0.0/0"
  gateway_id             = aws_internet_gateway.este.id
}

resource "aws_route_table" "aplicacao" {
  for_each = var.zonas
  vpc_id   = aws_vpc.esta.id
  tags     = { Name = "${var.nome}-aplicacao-${each.key}" }
}

resource "aws_route" "aplicacao_para_fora" {
  for_each               = var.zonas
  route_table_id         = aws_route_table.aplicacao[each.key].id
  destination_cidr_block = "0.0.0.0/0"
  nat_gateway_id         = try(aws_nat_gateway.este[each.key], one(values(aws_nat_gateway.este))).id
}

# A tabela dos dados não tem rota para fora. A ausência é proposital, e um teste a vigia.
resource "aws_route_table" "dados" {
  vpc_id = aws_vpc.esta.id
  tags   = { Name = "${var.nome}-dados" }
}

resource "aws_route_table_association" "publica" {
  for_each       = var.zonas
  subnet_id      = aws_subnet.publica[each.key].id
  route_table_id = aws_route_table.publica.id
}

resource "aws_route_table_association" "aplicacao" {
  for_each       = var.zonas
  subnet_id      = aws_subnet.aplicacao[each.key].id
  route_table_id = aws_route_table.aplicacao[each.key].id
}

resource "aws_route_table_association" "dados" {
  for_each       = var.zonas
  subnet_id      = aws_subnet.dados[each.key].id
  route_table_id = aws_route_table.dados.id
}

# Atalho grátis até o S3, sem passar pela saída paga.
resource "aws_vpc_endpoint" "s3" {
  vpc_id          = aws_vpc.esta.id
  service_name    = "com.amazonaws.${data.aws_region.atual.region}.s3"
  route_table_ids = values(aws_route_table.aplicacao)[*].id
  tags            = { Name = "${var.nome}-s3" }
}

data "aws_region" "atual" {}
```

| Sub-rede | Quem mora | Entra da internet? | Sai para a internet? |
| --- | --- | --- | --- |
| Pública | Balanceador e saídas | Sim | Sim |
| Aplicação | Contêineres | Não | Sim, pela saída (NAT) |
| Dados | Banco | Não | **Não** |

- **`cidrsubnet(faixa, 4, n)`** corta a rede em 16 pedaços iguais e devolve o pedaço `n`. Os quatro últimos ficam de reserva para o que você ainda não imaginou.
- **`for_each`** no lugar de `count`. Com `count`, cada sub-rede seria “a primeira”, “a segunda”. Com `for_each`, ela é “a da zona b”.
- **O grupo padrão vazio.** Toda VPC nasce com um grupo de segurança em que todos falam com todos. Aqui ele existe e não deixa passar nada.
- **O atalho do S3.** Sem ele, cada foto lida pelos contêineres passaria pela saída paga.

## Uma saída ou três

A saída (*NAT gateway*) é cobrada por hora e por gigabyte. Uma só é mais barata e tem um defeito: se a zona dela cair, as outras duas ficam sem falar com a internet. `nat_por_zona` deixa a escolha às claras. Veja o preço da sua região na [página da AWS](https://aws.amazon.com/vpc/pricing/) e decida por ambiente.

## A prova, sem criar nada

```hcl modulos/rede/tests/rede.tftest.hcl
mock_provider "aws" {
  mock_data "aws_region" {
    defaults = { region = "sa-east-1" }
  }
}

variables {
  nome         = "ipe-teste"
  faixa        = "10.20.0.0/16"
  zonas        = { "sa-east-1a" = 0, "sa-east-1b" = 1, "sa-east-1c" = 2 }
  nat_por_zona = true
}

run "os_enderecos_nao_se_cruzam" {
  command = plan
  assert {
    condition     = aws_subnet.dados["sa-east-1b"].cidr_block == "10.20.144.0/20"
    error_message = "A zona 1 dos dados fica no pedaço 9 do /16."
  }
  assert {
    condition = length(distinct(concat(
      values(aws_subnet.publica)[*].cidr_block,
      values(aws_subnet.aplicacao)[*].cidr_block,
      values(aws_subnet.dados)[*].cidr_block,
    ))) == 9
    error_message = "Duas sub-redes ficaram com os mesmos endereços."
  }
}

run "sem_uma_zona_os_enderecos_das_outras_ficam" {
  command = plan
  variables {
    zonas = { "sa-east-1b" = 1, "sa-east-1c" = 2 }
  }
  assert {
    condition     = aws_subnet.dados["sa-east-1b"].cidr_block == "10.20.144.0/20"
    error_message = "Tirar a zona a mudou o endereço da zona b."
  }
}

run "cada_zona_sai_pela_propria_porta" {
  assert {
    condition = alltrue([
      for z in keys(var.zonas) : aws_route.aplicacao_para_fora[z].nat_gateway_id == aws_nat_gateway.este[z].id
    ])
    error_message = "Se uma zona cair, as outras precisam continuar saindo."
  }
}

run "economia_usa_uma_saida_so" {
  variables {
    nat_por_zona = false
  }
  assert {
    condition     = length(aws_nat_gateway.este) == 1 && length(aws_route.aplicacao_para_fora) == 3
    error_message = "Era para ter uma saída, usada pelas três zonas."
  }
}

run "recusa_uma_zona_so" {
  command = plan
  variables {
    zonas = { "sa-east-1a" = 0 }
  }
  expect_failures = [var.zonas]
}

run "recusa_numero_repetido" {
  command = plan
  variables {
    zonas = { "sa-east-1a" = 0, "sa-east-1b" = 0 }
  }
  expect_failures = [var.zonas]
}

run "recusa_faixa_pequena" {
  command = plan
  variables {
    faixa = "10.20.0.0/24"
  }
  expect_failures = [var.faixa]
}
```

```bash
cd modulos/rede && terraform init && terraform test
```

```text
tests/rede.tftest.hcl... in progress
  run "os_enderecos_nao_se_cruzam"... pass
  run "sem_uma_zona_os_enderecos_das_outras_ficam"... pass
  run "cada_zona_sai_pela_propria_porta"... pass
  run "economia_usa_uma_saida_so"... pass
  run "recusa_uma_zona_so"... pass
  run "recusa_numero_repetido"... pass
  run "recusa_faixa_pequena"... pass
tests/rede.tftest.hcl... tearing down
tests/rede.tftest.hcl... pass

Success! 7 passed, 0 failed.
```

`mock_provider "aws" {}` põe um dublê no lugar da nuvem. Ele inventa os identificadores e responde na hora. O bloco `run` com `command = plan` só planeja. Sem essa linha, ele também “aplica” no dublê, o que é preciso quando a conferência compara identificadores.

O segundo teste é o das carteiras: tira a zona `a` e confere que a `b` não saiu do lugar.

> [!nao] Testar o que o Terraform já garante
>
> “A VPC tem a faixa que eu passei” repete o código com outras palavras e nunca vai falhar. Teste o que **você** decidiu: a conta dos endereços, a rota que não pode existir, o valor que deve ser recusado.

> [!atencao] O dublê aceita quase tudo
>
> Ele não sabe que uma máquina não existe naquela região, nem que a cota acabou. Um teste verde com provedor simulado prova a sua lógica, e não que a AWS concorda. No emulador, este módulo criou 37 recursos, e a segunda execução não mudou nada.
