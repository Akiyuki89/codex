> [!definicao]
>
> **Escalar** é ter mais tarefas quando o movimento sobe e menos quando desce. **Alarme** é ser avisado antes do cliente. E a **conta** mostra se o desenho cabe no bolso.

> [!analogia] O gerente que abre caixas
>
> O gerente olha a fila. Passou de certo tamanho, ele abre outro caixa **na hora**. Quando esvazia, espera cinco minutos antes de fechar, porque o ônibus pode estar chegando. E ele só liga para a dona por motivo sério: se ligar a cada tosse, ela para de atender.

```animacao
gerente-de-caixas-aws
```

## A escala

```hcl escala.tf
resource "aws_appautoscaling_target" "servico" {
  for_each           = { front = 2, api = 2 }
  service_namespace  = "ecs"
  scalable_dimension = "ecs:service:DesiredCount"
  resource_id        = "service/${aws_ecs_cluster.loja.name}/${each.key}"
  min_capacity       = each.value
  max_capacity       = 12
  depends_on         = [aws_ecs_service.front, aws_ecs_service.api]
}

resource "aws_appautoscaling_policy" "processador" {
  for_each           = aws_appautoscaling_target.servico
  name               = "processador-${each.key}"
  policy_type        = "TargetTrackingScaling"
  service_namespace  = each.value.service_namespace
  scalable_dimension = each.value.scalable_dimension
  resource_id        = each.value.resource_id
  target_tracking_scaling_policy_configuration {
    target_value       = 55
    scale_out_cooldown = 30
    scale_in_cooldown  = 300
    predefined_metric_specification {
      predefined_metric_type = "ECSServiceAverageCPUUtilization"
    }
  }
}
```

Quantas tarefas ela pede? A conta é uma regra de três:

$$\text{tarefas novas} = \left\lceil \text{tarefas} \times \frac{\text{uso medido}}{\text{uso desejado}} \right\rceil$$

Com 2 tarefas a 90% e a meta em 55%, são 2 × 90 ÷ 55 = 3,27, arredondado para **4**.

Por que 55%, e não 90%? Porque uma tarefa nova leva perto de um minuto para nascer e passar na checagem de saúde. Os 45% de folga atendem o público **nesse minuto**. E, se uma das duas zonas cair, metade das tarefas some, e a outra metade precisa aguentar.

### Quando processador não serve

Se a API passa o tempo esperando o banco, o processador fica em 20% com a fila crescendo. Nesse caso, siga `ALBRequestCountPerTarget`: visitas por tarefa. Descubra o número com um [teste de carga](/conceitos/testes-de-carga-em-uma-api-aspnet), e não por palpite.

## Quatro alarmes

```hcl escala.tf, os alarmes
locals {
  alarmes = {
    erros_5xx      = { espaco = "AWS/ApplicationELB", metrica = "HTTPCode_Target_5XX_Count", estatistica = "Sum", limite = 20, dim = { LoadBalancer = aws_lb.loja.arn_suffix } }
    banco_cpu      = { espaco = "AWS/RDS", metrica = "CPUUtilization", estatistica = "Average", limite = 80, dim = { DBInstanceIdentifier = aws_db_instance.loja.identifier } }
    banco_conexoes = { espaco = "AWS/RDS", metrica = "DatabaseConnections", estatistica = "Maximum", limite = 150, dim = { DBInstanceIdentifier = aws_db_instance.loja.identifier } }
  }
}
```

O quarto olha a demora:

```hcl escala.tf, a demora
# demora: o p95 do balanceador, em segundos
resource "aws_cloudwatch_metric_alarm" "demora" {
  alarm_name          = "quitanda-demora-p95"
  namespace           = "AWS/ApplicationELB"
  metric_name         = "TargetResponseTime"
  extended_statistic  = "p95"
  threshold           = 1
  dimensions          = { LoadBalancer = aws_lb.loja.arn_suffix }
  comparison_operator = "GreaterThanThreshold"
  period              = 60
  evaluation_periods  = 5
  datapoints_to_alarm = 4
  # … e o aviso, como no primeiro
}
```

O **p95** responde "95 de cada 100 visitas levaram menos que isto". A média esconde os azarados: 95 visitas de 50 ms e cinco de 8 segundos dão média de 447 ms, que parece razoável.

`datapoints_to_alarm = 3` de 5 quer dizer: três minutos ruins em cinco. Um soluço de um minuto não acorda ninguém.

Processador alto nas tarefas **não tem alarme**. A escala já cuida disso, e acordar alguém para ver a escala funcionar ensina a pessoa a ignorar o celular.

## A conta do mês

Movimento normal: 2 tarefas de front e 2 de API, de meia vCPU e 1 GB, em São Paulo.

```text Preços de São Paulo, janeiro de 2027
Fargate, CPU (ARM)                       1.460 vCPU-hora  US$     81,32
Fargate, memória (ARM)                     2.920 GB-hora  US$     17,87
Application Load Balancer, ligado              730 horas  US$     24,82
Application Load Balancer, uso              730 LCU-hora  US$      8,03
RDS PostgreSQL db.t4g.small Multi-AZ           730 horas  US$    100,01
RDS, disco gp3 Multi-AZ                            50 GB  US$     21,90
ElastiCache Valkey cache.t4g.micro           1.460 horas  US$     35,04
NAT Gateway, ligado                          1.460 horas  US$    135,78
NAT Gateway, tráfego                               60 GB  US$      5,58
IPv4 dos dois NATs                           1.460 horas  US$      7,30
CloudWatch Logs, receber                           15 GB  US$     13,50
CloudFront, entrega na América do Sul             200 GB  US$     22,00
CloudFront, pedidos HTTPS              6.000.000 pedidos  US$     13,20
ECR, imagens                                       10 GB  US$      1,00
Secrets Manager, segredos                     1 segredos  US$      0,40
CloudWatch, alarmes                            4 alarmes  US$      0,54
-----------------------------------------------------------------------
Total do mês                                              US$    488,29
```

São quatro tarefas × 730 horas × 0,5 vCPU. Os planos de preço fixo do CloudFront podem trocar as duas linhas dele por uma só: compare na página de preços antes de decidir.

### Onde cortar

```text Quanto cada corte tira por mês
Um NAT só (perde a segunda zona)      -US$ 71,54
Banco sem cópia (fora do ar na falha) -US$ 60,59
Logs de 15 GB para 5 GB               -US$ 9,00
```

O último não perde nada: é parar de registrar cada checagem de saúde. Os dois primeiros trocam dinheiro por risco, e quem decide isso é a dona, não o programador.

Depois de dois ou três meses com uso estável, um [Savings Plan](/conceitos/savings-plans-e-instancias-reservadas-na-aws) reduz a parte do Fargate. Assinar no primeiro dia é se comprometer com um palpite.

### No pico

Com 12 tarefas de cada lado por 20 horas no mês, o adicional é pequeno:

```text 20 tarefas a mais, por 20 horas
Fargate, CPU (ARM)      200 vCPU-hora  US$     11,14
Fargate, memória (ARM)    400 GB-hora  US$      2,45
----------------------------------------------------
Total do mês                           US$     13,59
```

Essa é a graça da escala: o pico custa **horas**, e não uma máquina grande o mês todo.

A seguir, [o que quebra e como sair](/conceitos/web-no-ecs-o-que-quebra-e-como-sair).

> [!atencao] Escalar o que não é o gargalo
>
> O banco está a 100%, as visitas demoram, e a escala responde com mais tarefas de API. Cada uma abre **mais dez conexões** no banco que já não aguentava. O remédio piora a doença. Antes de subir o máximo, descubra quem está esperando quem.
