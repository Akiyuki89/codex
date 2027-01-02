> [!definicao]
>
> **Application Load Balancer** é a porta de entrada de sistemas web. Ele recebe cada pedido HTTP, **lê** o que foi pedido e entrega a um servidor que esteja bem.

> [!analogia] A recepcionista da clínica
>
> Ela não só aponta para uma cadeira vazia. Ela **lê** o pedido: "exame de sangue é no segundo andar, consulta é aqui". Se um médico faltou, manda para outro. E o paciente nunca precisa saber quantos médicos existem, nem o nome deles.

```animacao
recepcionista-da-clinica-aws
```

## As quatro peças

**O caminho de um pedido**

```fluxo
https://quitanda.com.br/api/pedidos
Balanceador | três sub-redes públicas, uma por zona
Listener na porta 443 | abre o TLS com o certificado do ACM
Regra: o caminho começa com /api? | sim: vai para o grupo "api"
Target group "api" | sorteia entre os saudáveis
Contêiner 10.20.33.4:3000
```

O **listener** escuta uma porta. A **regra** decide. O **[target group](/conceitos/target-groups-e-health-checks-na-aws)** sabe quem está vivo. Um balanceador aceita até 100 regras e serve a vários sistemas de uma vez.

## Montar

A rede já existe, do [passo a passo da VPC](/conceitos/passo-a-passo-vpc-com-3-azs). Aqui está o que falta:

```hcl alb.tf
resource "aws_lb" "quitanda" {
  name               = "quitanda"
  load_balancer_type = "application"
  subnets            = [for s in aws_subnet.publica : s.id]
  security_groups    = [aws_security_group.alb.id] # 80 e 443 abertas para o mundo

  drop_invalid_header_fields = true
  enable_deletion_protection = false # em produção, true
}

resource "aws_lb_target_group" "api" {
  name        = "quitanda-api"
  port        = 3000
  protocol    = "HTTP"
  target_type = "ip"
  vpc_id      = aws_vpc.quitanda.id
  health_check { path = "/saude" }
}

resource "aws_lb_listener" "http" { # quem chega sem cadeado é mandado para o HTTPS
  load_balancer_arn = aws_lb.quitanda.arn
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

resource "aws_lb_listener" "https" {
  load_balancer_arn = aws_lb.quitanda.arn
  port              = 443
  protocol          = "HTTPS"
  certificate_arn   = aws_acm_certificate.site.arn
  ssl_policy        = "ELBSecurityPolicy-TLS13-1-2-Res-PQ-2025-09"
  default_action {
    type             = "forward"
    target_group_arn = aws_lb_target_group.api.arn
  }
}
```

```bash
terraform init > /dev/null && terraform apply -auto-approve > /dev/null
aws elbv2 describe-listeners --load-balancer-arn $(terraform state show -no-color aws_lb.quitanda | awk '$1=="arn"{gsub(/"/,"",$3); print $3}') \
  --query 'sort_by(Listeners,&Port)[].[Port,Protocol,DefaultActions[0].Type]' --output text
```

```text saída
80	HTTP	redirect
443	HTTPS	forward
```

Foi aplicado num [emulador](/conceitos/emular-a-aws-no-computador-com-moto-e-localstack). Na AWS, o balanceador leva uns dois minutos para ficar `active`, e o certificado precisa estar emitido antes.

Por fim, aponte o domínio para ele com um [alias](/conceitos/tipos-de-registro-e-alias-na-aws). Nunca anote o endereço numérico: ele muda.

## O que chega ao seu programa

Para o servidor, quem está ligando é o balanceador. O endereço do cliente vem num cabeçalho:

| Cabeçalho | Conteúdo |
| --- | --- |
| `X-Forwarded-For` | Endereço do cliente. Se ele já mandou um, o de verdade é o **último** acrescentado |
| `X-Forwarded-Proto` | `https`, mesmo que a conversa interna seja HTTP |
| `X-Amzn-Trace-Id` | Identificador do pedido, para achar nos logs |

Qualquer pessoa pode mandar um `X-Forwarded-For` falso. Configure o seu framework para confiar só no que o balanceador acrescentou, e não no primeiro da lista.

## Quanto custa

Uma parte fixa, e o uso em **LCU**. A cada hora, conta-se a medida que mais pesou entre quatro:

```py lcu.py
def lcu(novas_por_s, ativas, gb_por_hora, regras_por_s=0):
    partes = {"conexões novas": novas_por_s / 25, "conexões ativas": ativas / 3000,
              "GB por hora": gb_por_hora, "regras": regras_por_s / 1000}
    maior = max(partes, key=partes.get)
    return partes[maior], maior
for nome, caso in {"quitanda": (5, 300, 0.4), "promoção": (200, 9000, 6), "chat": (2, 60_000, 0.5)}.items():
    n, motivo = lcu(*caso)
    print(f"{nome:<9} {n:>5.1f} LCU, por causa de {motivo}".replace(".", ","))
```

```bash
python3 lcu.py
```

```text saída
quitanda    0,4 LCU, por causa de GB por hora
promoção    8,0 LCU, por causa de conexões novas
chat       20,0 LCU, por causa de conexões ativas
```

A quitanda, com 0,4 LCU em média, em São Paulo, em 1º de janeiro de 2027:

```text Conta do mês
Application Load Balancer, ligado     730 horas  US$     24,82
Application Load Balancer, uso     292 LCU-hora  US$      3,21
Endereço IPv4 público               2.190 horas  US$     10,95
--------------------------------------------------------------
Total do mês                                     US$     38,98
```

O custo fixo é quase tudo. Por isso, **um** balanceador com várias regras é melhor que um por sistema.

```ramos
ALB, NLB, API Gateway ou nada?
Site ou API em HTTP, com contêineres ou servidores -> ALB
Não é HTTP, ou precisa de endereço fixo -> NLB
Lambda, pouco tráfego, chaves de uso por cliente -> API Gateway
Um servidor só, de teste -> Nada. Elastic IP e Caddy
```

## Limites que aparecem

- Sub-redes de **/27 ou maiores**, com 8 endereços livres cada: ele cresce e precisa de lugar.
- Lambda como alvo: o pedido e a resposta vão até 1 MB cada.
- Um pico muito súbito pode dar alguns erros enquanto ele cresce. Para um evento com hora marcada, reserve capacidade (*LCU reservation*) antes.
- Cookies e cabeçalhos grandes demais dão `HTTP 400` no próprio balanceador, sem chegar ao seu programa.

> [!nao] Ligue os registros
>
> O ALB grava cada pedido no S3, com tempos separados: fila, servidor e resposta. Vem **desligado**. Sem ele, um [502 ou 504](/conceitos/502-503-e-504-no-balanceador-na-aws) vira adivinhação.

> [!atencao] O atalho por trás
>
> Se o servidor tem endereço público e aceita a porta 3000 do mundo, qualquer um passa por fora do balanceador, do WAF e dos registros. O security group do programa deve aceitar **só** o grupo do ALB.
