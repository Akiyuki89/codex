> [!definicao]
>
> No Fargate, cada tarefa do [ECS](/conceitos/cluster-task-definition-e-service-no-ecs) entra na sua [VPC](/conceitos/o-que-e-uma-vpc) como se fosse uma máquina: com **placa de rede**, **IP privado** e **firewall** dela. Como as tarefas nascem e morrem, o IP muda sempre. Quem dá um endereço fixo é o **balanceador**, e é o ECS que mantém a lista dele em dia.

> [!analogia] A recepcionista e os ramais
>
> Cada vendedora tem o próprio **ramal**. Elas entram e saem de turno, e os ramais mudam. O cliente nunca sabe disso: ele liga para **um número só**, e a recepcionista passa para quem está de plantão e **atendendo bem**. Ninguém de fora disca direto para um ramal.

```animacao
recepcionista-e-ramais-aws
```

## O desenho

```arvore
internet
└── balanceador # sub-redes públicas, porta 443 aberta a todos
    └── target-group # lista de IPs, atualizada pelo ECS
        ├── tarefa-1 # sub-rede privada, zona A
        ├── tarefa-2 # sub-rede privada, zona B
        └── tarefa-3 # sub-rede privada, zona C
```

Dois firewalls contam essa história. O do balanceador aceita o mundo na 443. O da tarefa aceita **só o balanceador**, na 8080, e se refere a ele pelo *security group*, não por IP.

## Em Terraform

```hcl main.tf
terraform {
  required_providers {
    aws = { source = "hashicorp/aws" }
  }
}

provider "aws" {
  region = "sa-east-1"
}

variable "vpc_id" { type = string }
variable "privadas" { type = list(string) }
variable "sg_do_balanceador" { type = string }
variable "ouvinte_https" { type = string }
variable "task_definition" { type = string }

resource "aws_security_group" "tarefa" {
  name   = "quitanda-api"
  vpc_id = var.vpc_id
}

resource "aws_vpc_security_group_ingress_rule" "so_do_balanceador" {
  security_group_id            = aws_security_group.tarefa.id
  referenced_security_group_id = var.sg_do_balanceador
  ip_protocol                  = "tcp"
  from_port                    = 8080
  to_port                      = 8080
}

resource "aws_vpc_security_group_egress_rule" "saida" {
  security_group_id = aws_security_group.tarefa.id
  cidr_ipv4         = "0.0.0.0/0"
  ip_protocol       = "-1"
}

resource "aws_lb_target_group" "api" {
  name                 = "quitanda-api"
  vpc_id               = var.vpc_id
  port                 = 8080
  protocol             = "HTTP"
  target_type          = "ip"
  deregistration_delay = 30

  health_check {
    path                = "/saude"
    interval            = 10
    healthy_threshold   = 2
    unhealthy_threshold = 3
  }
}

resource "aws_lb_listener_rule" "api" {
  listener_arn = var.ouvinte_https
  priority     = 10

  action {
    type             = "forward"
    target_group_arn = aws_lb_target_group.api.arn
  }

  condition {
    path_pattern { values = ["/api/*"] }
  }
}

resource "aws_ecs_service" "api" {
  name                              = "api"
  cluster                           = "quitanda"
  task_definition                   = var.task_definition
  desired_count                     = 3
  launch_type                       = "FARGATE"
  health_check_grace_period_seconds = 60

  network_configuration {
    subnets          = var.privadas
    security_groups  = [aws_security_group.tarefa.id]
    assign_public_ip = false
  }

  load_balancer {
    target_group_arn = aws_lb_target_group.api.arn
    container_name   = "api"
    container_port   = 8080
  }

  depends_on = [aws_lb_listener_rule.api]
}
```

```text terraform validate
Success! The configuration is valid.
```

Três linhas carregam a maior parte dos problemas:

- `target_type = "ip"`. O padrão é `instance`, e a tarefa do Fargate não é uma instância sua.
- `health_check_grace_period_seconds`. Durante esse tempo, o ECS **ignora** a reprovação do balanceador. Sem ele, um programa que leva 40 segundos para ligar é morto aos 30, para sempre.
- `deregistration_delay = 30`. O padrão é **300 segundos**. Com ele, cada publicação espera cinco minutos para soltar as tarefas antigas.

## A tarefa que sai de cena

**Desligar sem derrubar ninguém**

```fluxo
Sair da lista | o balanceador para de mandar pedidos novos
Escoar | os pedidos em andamento têm 30 segundos para acabar
SIGTERM | o ECS avisa o programa: vá terminando
Arrumar | fecha conexões, termina o que está na mão
SIGKILL | 30 segundos depois, desliga à força
```

O programa precisa **ouvir** o aviso:

```js desligar.js
const http = require("node:http");

const servidor = http.createServer((pedido, resposta) => {
  setTimeout(() => resposta.end("pedido fechado\n"), 800);   // um pedido demorado
}).listen(18252, () => console.log("no ar"));

process.on("SIGTERM", () => {
  console.log("aviso recebido: não aceito pedidos novos");
  servidor.close(() => { console.log("último pedido entregue, saindo"); process.exit(0); });
});
```

Aqui um cliente pede, e o aviso de desligar chega no meio do atendimento:

```text saída
no ar
aviso recebido: não aceito pedidos novos
pedido fechado
último pedido entregue, saindo
código de saída: 0
```

Sem aquele trecho do `SIGTERM`, o cliente receberia um erro a cada publicação. E cuidado com `CMD npm start` no Dockerfile: o aviso para no `npm` e pode não chegar ao programa. Use `CMD ["node", "server.js"]`.

## Sub-rede pública ou privada

| | Pública, com IP público | Privada, com NAT | Privada, com endpoints |
| --- | --- | --- | --- |
| Como baixa a imagem | Direto | Pelo NAT | Por dentro da AWS |
| Exposição | O firewall é a única barreira | Ninguém de fora chega | Ninguém de fora chega |
| Custo fixo | US$ 3,65 por tarefa | NAT por zona | Endpoint por zona |

Para uma tarefa ligar sem saída nenhuma, são necessários `ecr.api`, `ecr.dkr`, `logs` e o gateway do S3, que é grátis. Em duas zonas:

```text Três endpoints em duas zonas
Interface endpoint, por AZ  4.380 horas  US$     91,98
------------------------------------------------------
Total do mês                             US$     91,98
```

```text Um NAT em cada uma das duas zonas
NAT Gateway, ligado  1.460 horas  US$    135,78
-----------------------------------------------
Total do mês                      US$    135,78
```

Preços de 1º de janeiro de 2027, sem o tráfego. Se a tarefa precisa falar com um serviço de fora, como o de pagamento, o NAT volta à conta.

## Os erros, um a um

| Sintoma | Causa provável |
| --- | --- |
| Tarefa presa em `PENDING` e depois `CannotPullContainerError: … i/o timeout` | Sem caminho para o ECR |
| Liga, e morre a cada minuto: `Task failed ELB health checks` | Caminho de saúde errado, ou prazo de carência curto |
| `503 Service Unavailable` | Nenhuma tarefa saudável na lista |
| `The provided target group … has target type instance` | Faltou o `ip` |
| Abre no computador e não no balanceador | O programa escuta em `127.0.0.1`. Tem de ser `0.0.0.0` |

O último é dos mais frequentes. Dentro do contêiner, `127.0.0.1` é só ele mesmo.

> [!nao] Um balanceador para vários serviços
>
> Um ALB cobra cerca de US$ 25 por mês em São Paulo só por existir. Com regras por caminho ou por nome, dez serviços cabem no mesmo.

> [!atencao] O teste de saúde não deve testar o mundo
>
> Se `/saude` consulta o banco e o banco engasga, **todas** as tarefas ficam doentes juntas, e o ECS mata todas. Responda se o processo está de pé. Dependência se vigia com [alarme](/conceitos/alarmes-do-cloudwatch).
