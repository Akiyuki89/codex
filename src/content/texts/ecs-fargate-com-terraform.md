> [!definicao]
>
> O **ECS** roda contêineres na AWS. Com **Fargate**, você diz quanto de CPU e memória quer, e não vê servidor nenhum.

> [!analogia] O food truck de aluguel
>
> Você tem a receita e o cozinheiro. Em vez de comprar um caminhão, **aluga um pronto** pelo tempo que usar. Chegou mais gente? Aluga outro. Pneu furado é problema do dono.

```animacao
food-truck-de-aluguel-terraform
```

## As três peças

| Peça | É |
| --- | --- |
| **Cluster** | O estacionamento. Só um nome |
| **Definição de tarefa** | A receita: imagem, memória, variáveis, logs |
| **Serviço** | O gerente: “duas cópias, sempre” |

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

variable "imagem" {
  type    = string
  default = "public.ecr.aws/nginx/nginx:1.29-alpine"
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

resource "aws_security_group" "api" {
  name        = "loja-api"
  description = "API da loja"
  vpc_id      = aws_vpc.loja.id
}

resource "aws_cloudwatch_log_group" "api" {
  name              = "/loja/api"
  retention_in_days = 14
}

data "aws_iam_policy_document" "tarefas" {
  statement {
    actions = ["sts:AssumeRole"]
    principals {
      type        = "Service"
      identifiers = ["ecs-tasks.amazonaws.com"]
    }
  }
}

resource "aws_iam_role" "execucao" {
  name               = "loja-api-execucao"
  assume_role_policy = data.aws_iam_policy_document.tarefas.json
}

resource "aws_iam_role_policy_attachment" "execucao" {
  role       = aws_iam_role.execucao.name
  policy_arn = "arn:aws:iam::aws:policy/service-role/AmazonECSTaskExecutionRolePolicy"
}

resource "aws_iam_role" "programa" {
  name               = "loja-api-programa"
  assume_role_policy = data.aws_iam_policy_document.tarefas.json
}

resource "aws_ecs_cluster" "loja" {
  name = "loja"
}

resource "aws_ecs_task_definition" "api" {
  family                   = "loja-api"
  requires_compatibilities = ["FARGATE"]
  network_mode             = "awsvpc"
  cpu                      = 256
  memory                   = 512
  execution_role_arn       = aws_iam_role.execucao.arn
  task_role_arn            = aws_iam_role.programa.arn

  runtime_platform {
    cpu_architecture        = "ARM64"
    operating_system_family = "LINUX"
  }

  container_definitions = jsonencode([{
    name         = "api"
    image        = var.imagem
    essential    = true
    portMappings = [{ containerPort = 80 }]
    environment  = [{ name = "AMBIENTE", value = "producao" }]
    logConfiguration = {
      logDriver = "awslogs"
      options = {
        awslogs-group         = aws_cloudwatch_log_group.api.name
        awslogs-region        = "sa-east-1"
        awslogs-stream-prefix = "api"
      }
    }
  }])
}

resource "aws_ecs_service" "api" {
  name            = "api"
  cluster         = aws_ecs_cluster.loja.id
  task_definition = aws_ecs_task_definition.api.arn
  desired_count   = 2
  launch_type     = "FARGATE"

  network_configuration {
    subnets         = aws_subnet.privada[*].id
    security_groups = [aws_security_group.api.id]
  }

  deployment_circuit_breaker {
    enable   = true
    rollback = true
  }
}
```

```text terraform apply
Apply complete! Resources: 11 added, 0 changed, 0 destroyed.
```

## Os dois papéis

| | Quem usa | Para quê |
| --- | --- | --- |
| `execution_role_arn` | A AWS | Baixar a imagem, gravar logs, ler segredos no começo |
| `task_role_arn` | **Seu programa** | Ler o S3, mandar para uma fila |

Trocar os dois é o erro número um. A imagem não baixa? É o primeiro. O programa recebe `AccessDenied`? É o segundo.

## Uma versão nova

```bash
terraform apply -var imagem=123456789012.dkr.ecr.sa-east-1.amazonaws.com/loja:a1b2c3d
```

```text terraform plan, com outra imagem
  # aws_ecs_service.api will be updated in-place
  # aws_ecs_task_definition.api must be replaced
Plan: 1 to add, 1 to change, 1 to destroy.
```

A definição de tarefa é sempre **trocada**: cada versão é uma folha nova. Não se assuste com o `must be replaced`. O serviço sobe as cópias novas, espera ficarem saudáveis e desliga as velhas. Se não ficam, o `rollback` volta sozinho.

## Ligar ao balanceador

```hcl exemplo
load_balancer {
  target_group_arn = aws_lb_target_group.api.arn
  container_name   = "api"
  container_port   = 80
}
```

Dentro do `aws_ecs_service`. O grupo de destino precisa ter `target_type = "ip"`.

## Quem faz o deploy?

```ramos
A imagem muda dez vezes por dia
O Terraform troca a imagem -> Um caminho só, com plano a cada deploy
O CI troca pela AWS CLI -> Rápido; ponha ignore_changes em task_definition
```

As duas formas são comuns. O que não pode é as duas ao mesmo tempo.

> [!sim] Etiqueta da imagem pelo commit
>
> Com `:latest`, o Terraform não percebe que a imagem mudou, e ninguém sabe qual versão está no ar.

> [!nao] Tarefa na sub-rede privada sem saída
>
> Ela precisa baixar a imagem. Sem NAT nem *endpoints*, fica tentando até desistir, com `CannotPullContainerError`.

> [!atencao] O emulador não roda o contêiner
>
> Conferi que o código é aceito e que as peças se ligam. O contêiner subindo de verdade, só em uma conta real.
