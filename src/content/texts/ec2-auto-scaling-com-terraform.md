> [!definicao]
>
> Uma **instância EC2** é um servidor alugado. Um **Auto Scaling Group** cuida de vários iguais: mantém o número certo, troca os doentes e cria mais quando aperta.

> [!analogia] O gerente da lanchonete
>
> Ele tem uma regra: **duas pessoas no balcão, sempre**. Alguém passou mal, chama outra. Encheu, chama uma terceira. Você não contrata pessoas; diz ao gerente **quantas** quer.

```animacao
gerente-da-lanchonete-terraform
```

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

variable "ami" {
  type        = string
  description = "Imagem do sistema."
}

resource "aws_vpc" "loja" {
  cidr_block = "10.0.0.0/16"
}

resource "aws_subnet" "privada" {
  count             = 2
  vpc_id            = aws_vpc.loja.id
  availability_zone = ["sa-east-1a", "sa-east-1c"][count.index]
  cidr_block        = cidrsubnet("10.0.0.0/16", 8, count.index + 10)
}

resource "aws_launch_template" "api" {
  name_prefix   = "loja-api-"
  image_id      = var.ami
  instance_type = "t4g.micro"

  metadata_options {
    http_tokens = "required"
  }

  user_data = base64encode(<<-FIM
    #!/bin/bash
    dnf install -y nginx
    systemctl enable --now nginx
  FIM
  )
}

resource "aws_autoscaling_group" "api" {
  name                = "loja-api"
  min_size            = 2
  max_size            = 4
  vpc_zone_identifier = aws_subnet.privada[*].id

  launch_template {
    id      = aws_launch_template.api.id
    version = aws_launch_template.api.latest_version
  }

  instance_refresh {
    strategy = "Rolling"
    preferences {
      min_healthy_percentage = 50
    }
  }

  lifecycle {
    ignore_changes = [desired_capacity]
  }
}
```

```text terraform apply
Apply complete! Resources: 5 added, 0 changed, 0 destroyed.
```

Eu não pedi nenhum servidor. O grupo criou dois, porque o mínimo é 2:

```text aws autoscaling describe-auto-scaling-groups
InService	Healthy
InService	Healthy
```

## Linha por linha

| Trecho | Por quê |
| --- | --- |
| `http_tokens = "required"` | Fecha uma porta clássica de roubo de credenciais |
| `user_data` | O que o servidor faz ao nascer |
| `version = …latest_version` | Mudou o molde, o grupo percebe |
| `instance_refresh` | Troca aos poucos, com metade sempre no ar |
| `ignore_changes` | A quantidade atual é do grupo, e não do código |

Sem o `ignore_changes`, um `apply` em pleno pico poderia voltar para dois servidores, se você tivesse escrito `desired_capacity`.

## Crescer sozinho

```hcl exemplo
resource "aws_autoscaling_policy" "cpu" {
  name                   = "manter-cpu-em-60"
  autoscaling_group_name = aws_autoscaling_group.api.name
  policy_type            = "TargetTrackingScaling"

  target_tracking_configuration {
    predefined_metric_specification {
      predefined_metric_type = "ASGAverageCPUUtilization"
    }
    target_value = 60
  }
}
```

É um termostato: acima de 60% de CPU, entra mais um; abaixo, sai.

## Qual imagem

```hcl exemplo
data "aws_ssm_parameter" "al2023" {
  name = "/aws/service/ami-amazon-linux-latest/al2023-ami-kernel-default-arm64"
}
```

A AWS publica o identificador da imagem mais nova nesse endereço. `arm64` combina com máquinas `t4g`, que custam menos.

```ramos
Preciso mesmo de EC2?
Tenho um contêiner -> ECS com Fargate
Algo que roda de vez em quando -> Lambda
Preciso do sistema, de GPU ou de disco local -> EC2
```

> [!sim] Servidor descartável
>
> Trate cada um como se fosse sumir em cinco minutos: logs vão para fora, arquivos vão para o S3.

> [!nao] Entrar no servidor e consertar à mão
>
> O grupo o troca amanhã, e o conserto some. Conserte o molde.

> [!atencao] O que o emulador não mostra
>
> No meu teste, os servidores existem só como registro: o `user_data` não rodou, e a divisão entre as zonas não foi feita. Na AWS real, o grupo procura equilibrar as zonas que você deu.
