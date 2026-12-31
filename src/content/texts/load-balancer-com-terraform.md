> [!definicao]
>
> Um **Application Load Balancer** (ALB) recebe os visitantes e distribui entre os servidores saudáveis. Tem três peças: o **balanceador**, o **ouvinte** (a porta) e o **grupo de destino** (quem atende).

> [!analogia] A fila única do banco
>
> Uma fila, vários caixas. Uma pessoa na entrada diz “caixa 3”. Se o caixa 2 foi almoçar, **ninguém é mandado para lá**.

```animacao
fila-unica-do-banco-terraform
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

variable "certificado" {
  type        = string
  description = "ARN do certificado no ACM."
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

resource "aws_lb" "loja" {
  name                       = "loja"
  load_balancer_type         = "application"
  subnets                    = aws_subnet.publica[*].id
  drop_invalid_header_fields = true

  depends_on = [aws_internet_gateway.loja]
}

resource "aws_lb_target_group" "api" {
  name                 = "loja-api"
  vpc_id               = aws_vpc.loja.id
  port                 = 8080
  protocol             = "HTTP"
  target_type          = "ip"
  deregistration_delay = 30

  health_check {
    path                = "/saude"
    interval            = 15
    healthy_threshold   = 2
    unhealthy_threshold = 3
    matcher             = "200"
  }
}

resource "aws_lb_listener" "https" {
  load_balancer_arn = aws_lb.loja.arn
  port              = 443
  protocol          = "HTTPS"
  ssl_policy        = "ELBSecurityPolicy-TLS13-1-2-2021-06"
  certificate_arn   = var.certificado

  default_action {
    type             = "forward"
    target_group_arn = aws_lb_target_group.api.arn
  }
}

resource "aws_lb_listener" "http" {
  load_balancer_arn = aws_lb.loja.arn
  port              = 80
  protocol          = "HTTP"

  default_action {
    type = "redirect"
    redirect {
      port        = "443"
      protocol    = "HTTPS"
      status_code = "HTTP_301"
    }
  }
}

output "endereco" {
  value = aws_lb.loja.dns_name
}
```

```text terraform apply
Apply complete! Resources: 8 added, 0 changed, 0 destroyed.
```

```text aws elbv2 describe-listeners
80	HTTP	redirect
443	HTTPS	forward
```

Faltou de propósito o [security group](/conceitos/security-groups-com-terraform): em um projeto de verdade, passe `security_groups` com 443 e 80 abertos.

## Quem atende

| `target_type` | Para |
| --- | --- |
| `ip` | ECS com Fargate, EKS |
| `instance` | EC2 e Auto Scaling |
| `lambda` | Uma função |

No Auto Scaling, acrescente ao grupo `target_group_arns = [aws_lb_target_group.api.arn]` e `health_check_type = "ELB"`. Assim, quem não responde `/saude` é **trocado**, e não só ignorado.

## Duas aplicações, um balanceador

```hcl exemplo
resource "aws_lb_listener_rule" "painel" {
  listener_arn = aws_lb_listener.https.arn
  priority     = 10

  condition {
    host_header {
      values = ["painel.exemplo.com"]
    }
  }
  action {
    type             = "forward"
    target_group_arn = aws_lb_target_group.painel.arn
  }
}
```

Cada balanceador custa por hora. Dividir um entre vários serviços economiza.

## Os números que importam

- `deregistration_delay = 30`: quanto esperar as conversas em andamento antes de desligar um servidor. O padrão, 300 segundos, deixa cada deploy lento.
- `interval` × `unhealthy_threshold`: 15 × 3 = 45 segundos até perceber que um servidor caiu.

> [!sim] `/saude` deve ser barata
>
> Responda 200 se o processo está vivo. Se ela consulta o banco e o banco engasga, o balanceador tira **todos** os servidores de uma vez.

> [!nao] Esquecer a porta 80
>
> Quem digita o endereço sem `https` acha que o site caiu.

> [!atencao] O nome é curto
>
> O `name` do balanceador e do grupo aceita 32 caracteres. Com `loja-homologacao-servico-de-pagamentos`, o `apply` falha.
