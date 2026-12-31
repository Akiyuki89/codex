> [!definicao]
>
> Um bloco **`dynamic`** fabrica blocos **internos**. Você dá uma lista, e ele escreve um bloco para cada item.

> [!analogia] O carimbo de linhas
>
> O caderno de ponto precisa de uma linha por funcionário. Você pode riscar uma por uma ou usar um **carimbo de linha**: olha a lista de nomes e carimba tantas quantas houver.

```animacao
carimbo-de-linhas-terraform
```

## O problema

O `for_each` do recurso cria vários **recursos**. Aqui o recurso é um só, com várias regras dentro:

```hcl repetido
resource "aws_security_group" "site" {
  name = "site"

  ingress {
    from_port = 80
    # ...
  }
  ingress {
    from_port = 443
    # ...
  }
}
```

## Com dynamic

```hcl main.tf
terraform {
  required_providers {
    aws = {
      source  = "hashicorp/aws"
      version = "~> 6.0"
    }
  }
}

variable "entradas" {
  type = map(number)
  default = {
    http  = 80
    https = 443
  }
}

resource "aws_security_group" "site" {
  name = "site"

  dynamic "ingress" {
    for_each = var.entradas

    content {
      description = ingress.key
      from_port   = ingress.value
      to_port     = ingress.value
      protocol    = "tcp"
      cidr_blocks = ["0.0.0.0/0"]
    }
  }
}
```

Leia em três partes:

1. `dynamic "ingress"`: vou gerar blocos chamados `ingress`.
2. `for_each`: um para cada item daqui.
3. `content`: o recheio de cada um. O item se chama `ingress`, igual ao bloco.

```text terraform plan
              + description      = "http"
              + from_port        = 80
              + description      = "https"
              + from_port        = 443
Plan: 1 to add, 0 to change, 0 to destroy.
```

## Bloco opcional

Uma lista com zero ou um item liga e desliga o bloco:

```hcl exemplo
dynamic "logging" {
  for_each = var.guardar_logs ? [1] : []

  content {
    target_bucket = var.bucket_de_logs
  }
}
```

## Dê outro nome ao item

Quando `ingress.value.ingress` começa a confundir:

```hcl exemplo
dynamic "ingress" {
  for_each = var.regras
  iterator = regra

  content {
    from_port = regra.value.porta
    # ...
  }
}
```

> [!nao] dynamic dentro de dynamic
>
> Funciona, e ninguém entende. É o sinal de que o módulo tenta servir para tudo.

> [!atencao] Para regras de rede, há um caminho melhor
>
> A AWS tem recursos separados para cada regra, como `aws_vpc_security_group_ingress_rule`. Com `for_each` neles, cada regra tem o próprio endereço no estado, e mudar uma não toca nas outras. Veja em [Security groups](/conceitos/security-groups-com-terraform).
