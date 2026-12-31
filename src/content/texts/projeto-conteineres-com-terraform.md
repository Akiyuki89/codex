> [!definicao]
>
> O projeto junta três peças: um lugar para guardar **imagens** (ECR), um **serviço** com cópias do contêiner (ECS) e um **balanceador** na frente.

> [!analogia] O restaurante por quilo
>
> Na cozinha há potes **etiquetados com a data** (as imagens). No salão, duas bandejas do mesmo prato, para nunca faltar. O gerente só tira a bandeja velha **depois** que a nova está servida.

```animacao
bandeja-nova-antes-terraform
```

## O código

A rede vem do [projeto anterior](/conceitos/projeto-tres-camadas-com-terraform); aqui, ela entra resumida.

```hcl rede.tf
terraform {
  required_providers {
    aws = {
      source  = "hashicorp/aws"
      version = "~> 6.0"
    }
  }
}

resource "aws_vpc" "loja" {
  cidr_block = "10.0.0.0/16"
}

resource "aws_internet_gateway" "loja" {
  vpc_id = aws_vpc.loja.id
}

resource "aws_subnet" "publica" {
  count             = 2
  vpc_id            = aws_vpc.loja.id
  availability_zone = ["sa-east-1a", "sa-east-1c"][count.index]
  cidr_block        = cidrsubnet("10.0.0.0/16", 8, count.index)
}

resource "aws_subnet" "aplicacao" {
  count             = 2
  vpc_id            = aws_vpc.loja.id
  availability_zone = ["sa-east-1a", "sa-east-1c"][count.index]
  cidr_block        = cidrsubnet("10.0.0.0/16", 8, count.index + 10)
}
```

```hcl imagens.tf
resource "aws_ecr_repository" "api" {
  name                 = "loja/api"
  image_tag_mutability = "IMMUTABLE"

  image_scanning_configuration {
    scan_on_push = true
  }
}

resource "aws_ecr_lifecycle_policy" "api" {
  repository = aws_ecr_repository.api.name
  policy = jsonencode({
    rules = [{
      rulePriority = 1
      description  = "Guarda as últimas 20"
      selection = {
        tagStatus   = "any"
        countType   = "imageCountMoreThan"
        countNumber = 20
      }
      action = { type = "expire" }
    }]
  })
}
```

```hcl balanceador.tf
resource "aws_lb" "loja" {
  name               = "loja"
  load_balancer_type = "application"
  subnets            = aws_subnet.publica[*].id
  depends_on         = [aws_internet_gateway.loja]
}

resource "aws_lb_target_group" "api" {
  name                 = "loja-api"
  vpc_id               = aws_vpc.loja.id
  port                 = 8080
  protocol             = "HTTP"
  target_type          = "ip"
  deregistration_delay = 30

  health_check {
    path     = "/saude"
    interval = 15
  }
}

resource "aws_lb_listener" "http" {
  load_balancer_arn = aws_lb.loja.arn
  port              = 80
  protocol          = "HTTP"
  default_action {
    type             = "forward"
    target_group_arn = aws_lb_target_group.api.arn
  }
}
```

```hcl servico.tf
variable "versao" {
  type        = string
  description = "Etiqueta da imagem: o commit."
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
  name               = "loja-execucao"
  assume_role_policy = data.aws_iam_policy_document.tarefas.json
}

resource "aws_iam_role_policy_attachment" "execucao" {
  role       = aws_iam_role.execucao.name
  policy_arn = "arn:aws:iam::aws:policy/service-role/AmazonECSTaskExecutionRolePolicy"
}

resource "aws_cloudwatch_log_group" "api" {
  name              = "/loja/api"
  retention_in_days = 14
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

  container_definitions = jsonencode([{
    name         = "api"
    image        = "${aws_ecr_repository.api.repository_url}:${var.versao}"
    essential    = true
    portMappings = [{ containerPort = 8080 }]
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
  name                              = "api"
  cluster                           = aws_ecs_cluster.loja.id
  task_definition                   = aws_ecs_task_definition.api.arn
  desired_count                     = 2
  launch_type                       = "FARGATE"
  health_check_grace_period_seconds = 30

  network_configuration {
    subnets = aws_subnet.aplicacao[*].id
  }

  load_balancer {
    target_group_arn = aws_lb_target_group.api.arn
    container_name   = "api"
    container_port   = 8080
  }

  deployment_circuit_breaker {
    enable   = true
    rollback = true
  }

  depends_on = [aws_lb_listener.http]
}

output "endereco" {
  value = "http://${aws_lb.loja.dns_name}"
}
```

```text terraform apply -var versao=a1b2c3d
Apply complete! Resources: 17 added, 0 changed, 0 destroyed.
```

Para caber na página, deixei fora o HTTPS e os [security groups](/conceitos/security-groups-com-terraform). Os dois são obrigatórios em um projeto real, assim como o NAT, para as tarefas baixarem a imagem.

## O caminho de uma versão

**Do commit ao ar**

```fluxo
O CI constrói a imagem e dá a ela a etiqueta do commit
Envia para o ECR
terraform apply -var versao=COMMIT
O ECS sobe duas cópias novas
O balanceador espera /saude responder
As velhas param de receber e desligam
```

```text terraform plan -var versao=e4f5a6b
  # aws_ecs_service.api will be updated in-place
  # aws_ecs_task_definition.api must be replaced
Plan: 1 to add, 1 to change, 1 to destroy.
```

Uma versão nova mexe em **duas** peças: a receita e o serviço. Rede, balanceador e imagens não aparecem.

## Voltar atrás

```bash
terraform apply -var versao=a1b2c3d
```

A imagem antiga continua no ECR, com a mesma etiqueta. Por isso o `IMMUTABLE`: `a1b2c3d` será sempre o mesmo conteúdo.

## O ovo e a galinha

No primeiro `apply`, o repositório nasce vazio, e o serviço procura uma imagem que não existe. Crie o repositório antes, em outro [estado](/conceitos/dividir-o-state-em-camadas), junto da fundação. É onde ele deveria morar.

> [!sim] O arquivo do estado e a versão
>
> Guarde a versão atual em um arquivo no Git (`producao.tfvars`). O histórico do arquivo vira o histórico de deploys.

> [!nao] Etiqueta `latest`
>
> O plano diz “nada mudou”, e o serviço continua com a imagem antiga. E ninguém sabe para qual voltar.

> [!atencao] O que foi testado
>
> O emulador criou as peças e as ligações. O contêiner rodando, o balanceador respondendo e a troca sem parada só se veem em uma conta real.
