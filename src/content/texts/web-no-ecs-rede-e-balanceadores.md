> [!definicao]
>
> Antes de qualquer programa, a **rede**. Ela decide quem consegue falar com quem. Neste projeto há três camadas, e cada uma só aceita visita da camada de cima.

> [!analogia] Portas que só abrem por dentro
>
> Na quitanda, a porta da rua dá no balcão. A porta do balcão dá no estoque. A do estoque dá no cofre. **Não existe** porta da rua para o cofre, nem com a chave certa. Um ladrão precisaria passar por três salas com gente dentro.

```animacao
portas-por-dentro-aws
```

## As sub-redes

```hcl rede.tf
resource "aws_vpc" "loja" {
  cidr_block           = "10.20.0.0/16"
  enable_dns_support   = true
  enable_dns_hostnames = true
  tags                 = { Name = local.nome }
}

resource "aws_subnet" "programas" {
  for_each          = { for i, z in local.zonas : z => i }
  vpc_id            = aws_vpc.loja.id
  availability_zone = each.key
  cidr_block        = cidrsubnet("10.20.0.0/16", 4, each.value + 1)
  tags              = { Name = "programas-${each.key}" }
}

resource "aws_subnet" "dados" {
  for_each          = { for i, z in local.zonas : z => i }
  vpc_id            = aws_vpc.loja.id
  availability_zone = each.key
  cidr_block        = cidrsubnet("10.20.0.0/16", 8, each.value + 100)
  tags              = { Name = "dados-${each.key}" }
}
```

`cidrsubnet` corta a rede em pedaços sem errar na conta. Os programas ganham blocos grandes, porque **cada tarefa do Fargate ocupa um endereço**:

```py
import ipaddress
rede = ipaddress.ip_network("10.20.0.0/16")
quartos = list(rede.subnets(new_prefix=20)); pequenas = list(rede.subnets(new_prefix=24))
for nome, r in [("publica-a", pequenas[0]), ("programas-a", quartos[1]), ("programas-b", quartos[2]), ("dados-a", pequenas[100])]:
    print(f"{nome:<12} {str(r):<16} {r.num_addresses - 5:>5} endereços livres")
```

```text saída
publica-a    10.20.0.0/24       251 endereços livres
programas-a  10.20.16.0/20     4091 endereços livres
programas-b  10.20.32.0/20     4091 endereços livres
dados-a      10.20.100.0/24     251 endereços livres
```

O `- 5` é da AWS: ela reserva cinco endereços em cada sub-rede.

## As três tabelas de rota

| Camada | Para fora vai por | Consequência |
|---|---|---|
| Pública | Internet Gateway | só o NAT mora aqui |
| Programas | NAT Gateway | iniciam conversa com a internet; ninguém de fora inicia com eles |
| Dados | **nada** | o banco não fala com a internet, nem para vazar |

E um atalho que vale dinheiro:

```hcl rede.tf, o atalho
# o S3 por dentro, de graça: as imagens do ECR vêm por aqui
resource "aws_vpc_endpoint" "s3" {
  vpc_id          = aws_vpc.loja.id
  service_name    = "com.amazonaws.sa-east-1.s3"
  route_table_ids = [aws_route_table.programas.id]
}
```

As imagens de contêiner ficam guardadas no S3. Sem esse [endpoint gratuito](/conceitos/gateway-endpoints-na-aws), cada tarefa nova baixaria 200 MB pelo NAT, a US$ 0,093 por GB.

## As setas permitidas

Em vez de regras espalhadas, uma lista que se lê como o desenho:

```hcl portas.tf
# quem entra em quem: cada linha é uma seta do desenho
locals {
  setas = {
    alb_front   = { de = aws_security_group.alb.id, para = aws_security_group.front.id, porta = 3000 }
    alb_api     = { de = aws_security_group.alb.id, para = aws_security_group.api.id, porta = 8080 }
    front_api   = { de = aws_security_group.front.id, para = aws_security_group.api.id, porta = 8080 }
    api_banco   = { de = aws_security_group.api.id, para = aws_security_group.banco.id, porta = 5432 }
    front_cache = { de = aws_security_group.front.id, para = aws_security_group.cache.id, porta = 6379 }
    api_cache   = { de = aws_security_group.api.id, para = aws_security_group.cache.id, porta = 6379 }
  }
}

resource "aws_vpc_security_group_ingress_rule" "seta" {
  for_each                     = local.setas
  security_group_id            = each.value.para
  referenced_security_group_id = each.value.de
  ip_protocol                  = "tcp"
  from_port                    = each.value.porta
  to_port                      = each.value.porta
  description                  = each.key
}
```

A origem é **outro security group**, e não uma faixa de endereços. Tarefas nascem e morrem o dia todo, com endereços diferentes, e a regra continua certa.

Duas leituras dessa lista:

- o front **não** fala com o banco. Se alguém invadir o front, não chega aos dados direto;
- o balanceador fala com a API, porque o navegador chama `/api/*`.

## O balanceador

```hcl balanceador.tf
resource "aws_lb" "loja" {
  name               = "quitanda"
  internal           = true
  load_balancer_type = "application"
  security_groups    = [aws_security_group.alb.id]
  subnets            = [for s in aws_subnet.programas : s.id]
  idle_timeout       = 60
}

resource "aws_lb_listener" "http" {
  load_balancer_arn = aws_lb.loja.arn
  port              = 80
  protocol          = "HTTP"
  default_action {
    type             = "forward"
    target_group_arn = aws_lb_target_group.front.arn
  }
}

resource "aws_lb_listener_rule" "api" {
  listener_arn = aws_lb_listener.http.arn
  priority     = 10
  condition {
    path_pattern { values = ["/api/*"] }
  }
  action {
    type             = "forward"
    target_group_arn = aws_lb_target_group.api.arn
  }
}
```

Ele é **interno**: não tem endereço público. O CloudFront chega por uma porta particular, a [VPC origin](/conceitos/web-no-ecs-cloudfront-na-frente-de-tudo). Uma regra separa os dois serviços:

```ramos
O caminho pedido começa com /api/ ?
Sim -> Serviço api, porta 8080
Não -> Serviço front, porta 3000
```

## A saúde

```hcl balanceador.tf, o destino da API
resource "aws_lb_target_group" "api" {
  name                 = "quitanda-api"
  vpc_id               = aws_vpc.loja.id
  target_type          = "ip"
  protocol             = "HTTP"
  port                 = 8080
  deregistration_delay = 30
  health_check {
    path                = "/saude"
    interval            = 10
    healthy_threshold   = 2
    unhealthy_threshold = 3
  }
}
```

- A cada 10 segundos, o balanceador pergunta em `/saude`. Três respostas ruins, e a tarefa sai da lista.
- `deregistration_delay = 30`: ao sair, ela ainda tem 30 segundos para terminar o que começou. O padrão é 300, e cada publicação ficaria cinco minutos mais lenta.

A seguir, [o front-end](/conceitos/web-no-ecs-front-end-com-renderizacao-no-servidor).

> [!atencao] A porta do banco aberta para a VPC inteira
>
> `cidr 10.20.0.0/16` na porta 5432 funciona, e qualquer coisa criada nessa rede no futuro passa a alcançar o banco: uma máquina de teste, uma função de estágio. Aponte para o **security group** da API e durma melhor.
