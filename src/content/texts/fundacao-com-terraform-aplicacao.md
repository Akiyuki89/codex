> [!definicao]
>
> O **ECS** mantém contêineres ligados, e o **Fargate** fornece as máquinas sem que você cuide delas. Na frente fica um **balanceador**, que recebe a internet e reparte as visitas entre as cópias.

> [!analogia] O músico e o cabo
>
> Cada músico que chega ao bar traz o **próprio cabo** e o liga na mesa de som. Quando vai embora, leva o cabo, e a entrada fica livre. No bar onde os cabos são da casa, ninguém sabe de quem é cada um. Ninguém tem coragem de tirar nenhum, e a mesa vira um ninho.

```animacao
musico-e-cabo-terraform
```

## O contrato

```hcl modulos/aplicacao/contrato.tf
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
    condition     = length(var.nome) <= 21
    error_message = "O balanceador aceita nomes curtos. Use até 21 letras."
  }
}

variable "rede" {
  type = object({
    versao          = number
    vpc             = string
    redes_publicas  = list(string)
    redes_aplicacao = list(string)
  })
  validation {
    condition     = var.rede.versao == 1
    error_message = "Esta camada entende a versão 1 do contrato da rede."
  }
}

variable "dados" {
  type = object({
    versao         = number
    banco_endereco = string
    banco_porta    = number
    banco_nome     = string
    banco_segredo  = string
    banco_porteiro = string
    arquivos       = string
    arquivos_arn   = string
  })
  validation {
    condition     = var.dados.versao == 1
    error_message = "Esta camada entende a versão 1 do contrato dos dados."
  }
}

variable "imagem" {
  type        = string
  description = "Imagem com digest: ...@sha256:..."
  validation {
    condition     = can(regex("@sha256:[0-9a-f]{64}$", var.imagem))
    error_message = "Publique pelo digest, e não pela etiqueta: ela pode mudar de dono."
  }
}

variable "certificado" {
  type        = string
  description = "ARN do certificado HTTPS"
}

variable "copias" {
  type = number
  validation {
    condition     = var.copias >= 2
    error_message = "Com uma cópia só, se ela cair, o site cai junto. Use duas ou mais."
  }
}

output "endereco" {
  value = aws_lb.porta.dns_name
}
```

São dois contratos de entrada, um por camada de baixo. A aplicação pede **só o que usa**: a rede publica também as sub-redes de dados, e este módulo nem fica sabendo que elas existem.

A imagem só é aceita com o **digest**, aquela sequência depois de `@sha256:`. Uma etiqueta como `latest` pode apontar para outra coisa amanhã. O digest é a impressão digital do conteúdo.

## A porta da frente

```hcl modulos/aplicacao/porta.tf
# A porta de entrada: só ela aparece na internet.
resource "aws_security_group" "porta" {
  name        = "${var.nome}-porta"
  description = "Balanceador. Recebe a internet na 443"
  vpc_id      = var.rede.vpc
  tags        = { Name = "${var.nome}-porta" }
}

resource "aws_vpc_security_group_ingress_rule" "internet" {
  security_group_id = aws_security_group.porta.id
  description       = "Internet, so por HTTPS"
  cidr_ipv4         = "0.0.0.0/0"
  ip_protocol       = "tcp"
  from_port         = 443
  to_port           = 443
}

resource "aws_vpc_security_group_egress_rule" "porta_para_servico" {
  security_group_id            = aws_security_group.porta.id
  description                  = "So para a aplicacao"
  referenced_security_group_id = aws_security_group.servico.id
  ip_protocol                  = "tcp"
  from_port                    = 8080
  to_port                      = 8080
}

resource "aws_lb" "porta" {
  name                       = var.nome
  load_balancer_type         = "application"
  subnets                    = var.rede.redes_publicas
  security_groups            = [aws_security_group.porta.id]
  drop_invalid_header_fields = true
}

resource "aws_lb_target_group" "servico" {
  name_prefix          = "ipe-"
  vpc_id               = var.rede.vpc
  target_type          = "ip"
  protocol             = "HTTP"
  port                 = 8080
  deregistration_delay = 30
  health_check {
    path                = "/saude"
    healthy_threshold   = 2
    unhealthy_threshold = 3
    interval            = 10
  }
  # O grupo novo nasce antes de o antigo sair. Por isso name_prefix, e não name.
  lifecycle {
    create_before_destroy = true
  }
}

resource "aws_lb_listener" "https" {
  load_balancer_arn = aws_lb.porta.arn
  port              = 443
  protocol          = "HTTPS"
  ssl_policy        = "ELBSecurityPolicy-TLS13-1-2-2021-06"
  certificate_arn   = var.certificado
  default_action {
    type             = "forward"
    target_group_arn = aws_lb_target_group.servico.arn
  }
}
```

Trocar um grupo de destino em uso é impossível: o balanceador ainda aponta para ele. `create_before_destroy` cria o novo, muda o balanceador e só então apaga o antigo. Por isso o nome é um **prefixo**. Com nome fixo, os dois não caberiam ao mesmo tempo.

## O serviço

```hcl modulos/aplicacao/servico.tf
data "aws_region" "atual" {}

resource "aws_security_group" "servico" {
  name        = "${var.nome}-servico"
  description = "Conteineres da aplicacao"
  vpc_id      = var.rede.vpc
  tags        = { Name = "${var.nome}-servico" }
}

resource "aws_vpc_security_group_ingress_rule" "da_porta" {
  security_group_id            = aws_security_group.servico.id
  description                  = "So o balanceador entra"
  referenced_security_group_id = aws_security_group.porta.id
  ip_protocol                  = "tcp"
  from_port                    = 8080
  to_port                      = 8080
}

resource "aws_vpc_security_group_egress_rule" "para_fora" {
  security_group_id = aws_security_group.servico.id
  description       = "Imagem, segredos e APIs, sempre por HTTPS"
  cidr_ipv4         = "0.0.0.0/0"
  ip_protocol       = "tcp"
  from_port         = 443
  to_port           = 443
}

resource "aws_vpc_security_group_egress_rule" "para_o_banco" {
  security_group_id            = aws_security_group.servico.id
  description                  = "Banco"
  referenced_security_group_id = var.dados.banco_porteiro
  ip_protocol                  = "tcp"
  from_port                    = var.dados.banco_porta
  to_port                      = var.dados.banco_porta
}

# A regra mora com quem pede a entrada. Apagou a aplicação, a porta do banco se fecha junto.
resource "aws_vpc_security_group_ingress_rule" "entrar_no_banco" {
  security_group_id            = var.dados.banco_porteiro
  description                  = var.nome
  referenced_security_group_id = aws_security_group.servico.id
  ip_protocol                  = "tcp"
  from_port                    = var.dados.banco_porta
  to_port                      = var.dados.banco_porta
}

resource "aws_cloudwatch_log_group" "servico" {
  name              = "/ecs/${var.nome}"
  retention_in_days = 30
}

resource "aws_ecs_cluster" "este" {
  name = var.nome
}

resource "aws_ecs_task_definition" "servico" {
  family                   = var.nome
  requires_compatibilities = ["FARGATE"]
  network_mode             = "awsvpc"
  cpu                      = 512
  memory                   = 1024
  execution_role_arn       = aws_iam_role.ligar.arn
  task_role_arn            = aws_iam_role.programa.arn
  runtime_platform {
    cpu_architecture        = "ARM64"
    operating_system_family = "LINUX"
  }
  container_definitions = jsonencode([{
    name                   = "loja"
    image                  = var.imagem
    essential              = true
    readonlyRootFilesystem = true
    portMappings           = [{ containerPort = 8080 }]
    environment = [
      { name = "BANCO_ENDERECO", value = var.dados.banco_endereco },
      { name = "BANCO_NOME", value = var.dados.banco_nome },
      # Vai o endereço da senha, e não a senha. O programa a busca ao conectar, porque ela troca sozinha.
      { name = "BANCO_SEGREDO", value = var.dados.banco_segredo },
      { name = "ARQUIVOS", value = var.dados.arquivos },
    ]
    logConfiguration = {
      logDriver = "awslogs"
      options = {
        awslogs-group         = aws_cloudwatch_log_group.servico.name
        awslogs-region        = data.aws_region.atual.region
        awslogs-stream-prefix = "loja"
      }
    }
  }])
}

resource "aws_ecs_service" "servico" {
  name            = "loja"
  cluster         = aws_ecs_cluster.este.id
  task_definition = aws_ecs_task_definition.servico.arn
  desired_count   = var.copias
  launch_type     = "FARGATE"

  network_configuration {
    subnets          = var.rede.redes_aplicacao
    security_groups  = [aws_security_group.servico.id]
    assign_public_ip = false
  }
  load_balancer {
    target_group_arn = aws_lb_target_group.servico.arn
    container_name   = "loja"
    container_port   = 8080
  }
  # Versão que não fica de pé volta sozinha para a anterior.
  deployment_circuit_breaker {
    enable   = true
    rollback = true
  }
  depends_on = [aws_lb_listener.https]
}
```

A regra `entrar_no_banco` é o cabo do músico. Ela abre uma porta num grupo que é da **outra** camada, mas o dono dela é a aplicação. Destruiu a aplicação, a entrada fechou. O módulo de dados nunca precisa de uma lista de quem pode entrar.

As regras apontam para **grupos**, e não para endereços. Uma cópia nova da loja, com qualquer endereço, já nasce autorizada.

## Dois crachás

```hcl modulos/aplicacao/permissoes.tf
data "aws_iam_policy_document" "ecs_assume" {
  statement {
    actions = ["sts:AssumeRole"]
    principals {
      type        = "Service"
      identifiers = ["ecs-tasks.amazonaws.com"]
    }
  }
}

# Dois crachás. Este é de quem liga o contêiner: baixa a imagem e escreve o registro.
resource "aws_iam_role" "ligar" {
  name               = "${var.nome}-ligar"
  assume_role_policy = data.aws_iam_policy_document.ecs_assume.json
}

resource "aws_iam_role_policy_attachment" "ligar" {
  role       = aws_iam_role.ligar.name
  policy_arn = "arn:aws:iam::aws:policy/service-role/AmazonECSTaskExecutionRolePolicy"
}

# E este é do programa: lê a senha do banco, mexe nos arquivos dele e em mais nada.
resource "aws_iam_role" "programa" {
  name               = "${var.nome}-programa"
  assume_role_policy = data.aws_iam_policy_document.ecs_assume.json
}

data "aws_iam_policy_document" "programa" {
  statement {
    actions   = ["secretsmanager:GetSecretValue"]
    resources = [var.dados.banco_segredo]
  }
  statement {
    actions   = ["s3:GetObject", "s3:PutObject"]
    resources = ["${var.dados.arquivos_arn}/*"]
  }
}

resource "aws_iam_role_policy" "programa" {
  name   = "o-que-o-programa-usa"
  role   = aws_iam_role.programa.id
  policy = data.aws_iam_policy_document.programa.json
}
```

| Papel | Quem usa | Pode |
| --- | --- | --- |
| `ligar` | O ECS, antes de o programa existir | Baixar a imagem e escrever o registro |
| `programa` | O seu código | Ler **um** segredo e mexer em **um** bucket |

Se alguém invadir a loja, ganha o crachá `programa`. Com ele não se cria máquina, não se lê outro bucket e não se apaga nada.

## A senha que troca sozinha

O ECS sabe colocar um segredo numa variável de ambiente ao ligar o contêiner. É prático e tem uma armadilha: a variável **não muda** depois. A AWS troca a senha do banco, e as cópias antigas continuam com a velha.

Aqui o contêiner recebe o **endereço** do segredo, em `BANCO_SEGREDO`. O programa busca a senha ao abrir uma conexão e busca de novo se ela for recusada.

> [!nao] Uma regra de entrada com 0.0.0.0/0 “só para testar”
>
> Alguém não consegue conectar no banco e abre a porta para o mundo. Funciona na hora, e robôs acham a porta em minutos. O caminho é descobrir **qual grupo** falta na regra. Neste projeto, a política recusa esse plano.

> [!atencao] O que não foi provado aqui
>
> Esta camada passou nos testes com provedor simulado, e o plano dela leu os contratos das outras duas no emulador. Não a aplicamos por inteiro: o emulador perde a descrição de algumas regras e não roda contêineres. Se a loja liga e responde em `/saude`, só uma conta de treino pode dizer.
