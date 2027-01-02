> [!definicao]
>
> O painel já roda. Falta o que separa um teste de um sistema: um **endereço que se decora**, o **cadeado** no navegador e **alguém avisado** quando algo para.

> [!analogia] A placa, a fechadura e o alarme
>
> Loja nova precisa de **placa**, para acharem a porta; de **fechadura**, para ninguém ouvir a conversa; e de **alarme**, que toca no celular da Jandira. Alarme que toca por causa do gato, toda noite, acaba desligado. E o ladrão entra nesse dia.

```animacao
placa-fechadura-alarme-aws
```

## O cadeado

```hcl dominio.tf
resource "aws_acm_certificate" "painel" {
  domain_name       = var.dominio
  validation_method = "DNS"
  lifecycle { create_before_destroy = true }
}

# o registro que prova que o domínio é nosso; fica para sempre, porque a renovação olha para ele
resource "aws_route53_record" "prova" {
  for_each = {
    for o in aws_acm_certificate.painel.domain_validation_options : o.domain_name => o
  }
  zone_id = data.aws_route53_zone.quitanda.zone_id
  name    = each.value.resource_record_name
  type    = each.value.resource_record_type
  records = [each.value.resource_record_value]
  ttl     = 300
}

# espera a AWS enxergar o registro antes de ligar a porta 443
resource "aws_acm_certificate_validation" "painel" {
  certificate_arn         = aws_acm_certificate.painel.arn
  validation_record_fqdns = [for r in aws_route53_record.prova : r.fqdn]
}
```

O [ACM](/conceitos/aws-certificate-manager) pergunta: "este domínio é seu?". A resposta é um registro com um nome e um valor que só você poderia criar. Enquanto ele existir, a renovação acontece sozinha. Quem "limpa" o DNS e apaga esse registro descobre meses depois, com o cadeado quebrado.

## A porta

```hcl balanceador.tf
resource "aws_lb_listener" "http" {
  load_balancer_arn = aws_lb.painel.arn
  port              = 80
  protocol          = "HTTP"
  default_action {
    type = "redirect"
    redirect {
      protocol    = "HTTPS"
      port        = "443"
      status_code = "HTTP_301"
    }
  }
}

resource "aws_lb_listener" "https" {
  load_balancer_arn = aws_lb.painel.arn
  port              = 443
  protocol          = "HTTPS"
  ssl_policy        = "ELBSecurityPolicy-TLS13-1-2-Res-PQ-2025-09"
  certificate_arn   = aws_acm_certificate_validation.painel.certificate_arn

  # primeiro o login, depois o programa
  default_action {
    order = 1
    type  = "authenticate-cognito"
    authenticate_cognito {
      user_pool_arn       = aws_cognito_user_pool.equipe.arn
      user_pool_client_id = aws_cognito_user_pool_client.painel.id
      user_pool_domain    = aws_cognito_user_pool_domain.login.domain
      scope               = "openid email"
      session_timeout     = 43200
    }
  }
  default_action {
    order            = 2
    type             = "forward"
    target_group_arn = aws_lb_target_group.painel.arn
  }
}
```

As duas ações têm ordem: primeiro o login, depois o programa. Quem não entrou **nem chega** ao ECS. Dois detalhes travam a maioria das pessoas:

- `scope = "openid email"`: o padrão é só `openid`, e aí o crachá vem sem e-mail;
- no Cognito, o endereço de volta é exatamente `https://painel.quitanda.example/oauth2/idpresponse`. Uma letra maiúscula ou uma barra a mais, e o login termina em erro.

A sessão dura 12 horas (`43200` segundos). O padrão é de sete dias, muito para um celular que anda na rua.

## Os oito alarmes

```hcl alarmes.tf
# o que a pessoa sente vem primeiro; o que avisa antes vem depois
alarmes = {
  erros-do-programa = { ns = "AWS/ApplicationELB", m = "HTTPCode_Target_5XX_Count", est = "Sum", op = "GreaterThanThreshold", n = 5, dim = local.lb }
  sem-resposta      = { ns = "AWS/ApplicationELB", m = "HTTPCode_ELB_5XX_Count", est = "Sum", op = "GreaterThanThreshold", n = 5, dim = local.lb }
  demora-p95        = { ns = "AWS/ApplicationELB", m = "TargetResponseTime", est = "p95", op = "GreaterThanThreshold", n = 1, dim = local.lb }
  uma-tarefa-so     = { ns = "AWS/ApplicationELB", m = "HealthyHostCount", est = "Minimum", op = "LessThanThreshold", n = 2, dim = local.tg }
  banco-processador = { ns = "AWS/RDS", m = "CPUUtilization", est = "Average", op = "GreaterThanThreshold", n = 80, dim = local.db }
  banco-creditos    = { ns = "AWS/RDS", m = "CPUCreditBalance", est = "Minimum", op = "LessThanThreshold", n = 60, dim = local.db }
  banco-disco       = { ns = "AWS/RDS", m = "FreeStorageSpace", est = "Minimum", op = "LessThanThreshold", n = 4e9, dim = local.db }
  banco-conexoes    = { ns = "AWS/RDS", m = "DatabaseConnections", est = "Maximum", op = "GreaterThanThreshold", n = 120, dim = local.db }
}
```

Os quatro primeiros são **o que a pessoa sente**. Os outros avisam antes. A diferença entre os dois primeiros conta quem está doente:

```ramos
Chegou erro 5xx: quem respondeu?
HTTPCode_Target_5XX -> o programa respondeu com erro: leia o log do painel
HTTPCode_ELB_5XX -> o balanceador não teve a quem entregar: veja as tarefas
```

`treat_missing_data` também muda por alarme. Sem visitas, não há medida de erro, e isso é bom. Mas sem medida de tarefas saudáveis, algo está muito errado: esse conta como problema.

Cada um vale três minutos ruins em cinco. Um soluço de um minuto não acorda ninguém.

## O roteiro das 3 da manhã

| Alarme | Causa comum | Primeiro passo |
|---|---|---|
| `sem-resposta` | nenhuma tarefa saudável | `aws ecs describe-services`, campo `events` |
| `erros-do-programa` | versão nova | voltar a versão, depois ler o log |
| `demora-p95` | consulta lenta | log do banco: o que passou de 500 ms |
| `uma-tarefa-so` | tarefa morrendo por memória | motivo em `stoppedReason` |
| `banco-creditos` | máquina pequena demais | parar o relatório; depois, uma `m7g` |
| `banco-disco` | histórico crescendo | o disco cresce sozinho até 100 GB: confira |
| `banco-conexoes` | tarefas demais | cada tarefa abre até 16 conexões |

Essa última conta merece ser feita antes: 2 processos × 8 conexões guardadas = 16 por tarefa. Com 6 tarefas, 96. Na troca de versão, o dobro: 192. O alarme está em 120, e o limite deste banco é perto de 200. **Seis tarefas e uma publicação ao mesmo tempo chegam perto do teto.** A saída é diminuir o bolso de conexões ou usar o [RDS Proxy](/conceitos/rds-proxy).

Publicou uma versão ruim? O caminho de volta é a anterior, que ainda está no ECR:

```bash voltar
terraform apply -var versao=1.0.0
```

## O log

Uma linha por pedido, em JSON, com a rota, o código e o tempo:

```json duas linhas reais do teste
{"rota": "/entregas/<int:numero>", "metodo": "POST", "codigo": 303, "ms": 4, "rastro": null}
{"rota": "/entregas/<int:numero>", "metodo": "POST", "codigo": 409, "ms": 1, "rastro": null}
```

No [Logs Insights](/conceitos/logs-e-logs-insights-no-cloudwatch), isso vira pergunta: `filter codigo >= 500 | stats count(*) by rota`. Não há e-mail nem endereço de cliente na linha. Log é lido por muita gente.

## Desmontar

1. `deletion_protection = false` no banco, no balanceador e no Cognito, e `terraform apply`.
2. Apague as cópias do cofre quando o prazo mínimo de 30 dias passar. O cofre trancado **recusa** antes disso.
3. Esvazie o repositório de imagens.
4. `terraform destroy`. Ele cria o snapshot `painel-final`, que continua custando por GB.
5. Um dia depois, confira a fatura: NAT, endereços IP e snapshots são os que sobram.

O projeto seguinte faz uma API sem nenhum servidor ligado: [API serverless](/conceitos/api-serverless-na-aws-o-desenho).

> [!atencao] O alarme sem dono
>
> O tópico `painel-plantao` nasce **sem ninguém inscrito**. Os alarmes ficam vermelhos no console, e nenhum telefone toca. Inscreva as pessoas, confirme o e-mail que chega e faça o teste: `aws cloudwatch set-alarm-state --alarm-name painel-sem-resposta --state-value ALARM --state-reason teste`.
