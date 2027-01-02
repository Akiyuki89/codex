> [!definicao]
>
> **Escalar pela fila** é decidir quantos trabalhadores ligar olhando o que falta fazer. A medida é **trabalhos por trabalhador**: se cada um tem dez pela frente, está bom; se tem cem, faltam trabalhadores.

> [!analogia] Os caixas do supermercado
>
> O gerente não mede o suor do caixa. Ele olha o **tamanho da fila por caixa aberto**. Passou de cinco pessoas por caixa? Abre outro. E de madrugada, com a loja vazia e nenhum caixa aberto, a conta "pessoas por caixa" não existe: quem chama o primeiro caixa é a **campainha** do balcão.

```animacao
campainha-do-caixa-aws
```

## Por que não CPU

Um trabalhador processa um relatório por vez e usa quase toda a CPU, com 1 ou com 3 mil na fila. A CPU dá o mesmo número nos dois casos. Pior: se o trabalho espera muito pelo banco, a CPU fica baixa com a fila transbordando, e o serviço **encolhe**.

## Escolher o número

Cada trabalho dura 40 segundos. Com 10 por trabalhador, quem chega espera uns 7 minutos. É só isso que o alvo decide: **quanto tempo na fila você aceita**.

Uma simulação de uma manhã, com 3 mil pedidos às 8h e tarefas que levam um minuto para nascer:

```py escala.py, a regra de cada minuto
def regra(na_fila, por_tarefa, teto=60):
    return min(teto, ceil(na_fila / por_tarefa))
```

```text Quatro jeitos de dimensionar
2 fixas                terminou em  1001 min |    48 horas de tarefa no dia
60 fixas, o dia todo   terminou em    34 min |  1440 horas de tarefa no dia
10 na fila por tarefa  terminou em    56 min |    34 horas de tarefa no dia
45 na fila por tarefa  terminou em   143 min |    34 horas de tarefa no dia
```

Leia as duas últimas linhas juntas. O alvo folgado, de 45, demora mais que o dobro e **gasta as mesmas horas**. No Fargate, 60 tarefas por uma hora custam o mesmo que 6 por dez horas. Ser lento não economiza.

É um modelo com contas exatas. Na AWS, as medidas atrasam um ou dois minutos e o serviço encolhe mais devagar.

## A regra de 1 em diante

```hcl infra/escala.tf
# de 1 em diante: mantém 10 trabalhos na fila para cada tarefa
resource "aws_appautoscaling_policy" "por_tarefa" {
  name               = "fila-por-tarefa"
  policy_type        = "TargetTrackingScaling"
  service_namespace  = aws_appautoscaling_target.t.service_namespace
  resource_id        = aws_appautoscaling_target.t.resource_id
  scalable_dimension = aws_appautoscaling_target.t.scalable_dimension

  target_tracking_scaling_policy_configuration {
    target_value       = 10
    scale_out_cooldown = 60
    scale_in_cooldown  = 300

    customized_metric_specification {
      metrics {
        id          = "por_tarefa"
        label       = "trabalhos na fila por tarefa"
        expression  = "(esperando + fazendo) / tarefas"
        return_data = true
      }
      # … as três medidas: esperando, fazendo e tarefas
    }
  }
}
```

A conta soma o que **espera** com o que está **sendo feito**. Só com a primeira, os últimos 60 relatórios sairiam da fila, a medida iria a zero, e o serviço desligaria trabalhadores no meio deles.

Ligar leva 60 segundos entre decisões; desligar, 300. Ligar cedo demais custa centavos. Desligar cedo demais interrompe trabalho.

Mesmo assim, encolher pode escolher uma tarefa ocupada. O [código do artigo anterior](/conceitos/workers-na-aws-fargate-spot) já trata esse caso: é o mesmo sinal. Para trabalhos indivisíveis, o ECS tem a **proteção de tarefa**, que o próprio programa liga enquanto trabalha.

## De zero a um

Com zero tarefas, a divisão não tem resultado, e a regra acima nunca acorda. Falta a campainha:

```hcl infra/escala.tf, a campainha
resource "aws_cloudwatch_metric_alarm" "acorda" {
  alarm_name          = "quitanda-relatorios-acorda"
  comparison_operator = "GreaterThanThreshold"
  threshold           = 0
  evaluation_periods  = 1
  alarm_actions       = [aws_appautoscaling_policy.acorda.arn]

  # só vale quando não há ninguém trabalhando
  metric_query {
    id          = "sem_ninguem"
    expression  = "IF(FILL(tarefas, 0) < 1, esperando, 0)"
    return_data = true
  }
  # … as duas medidas
}
```

A expressão diz: se não há ninguém trabalhando, conte a fila; se há, conte zero. Assim o alarme só toca quando é preciso, e manda o serviço para **uma** tarefa. Daí em diante a regra principal assume.

O primeiro pedido do dia paga a espera: o alarme, a tarefa nascendo, perto de dois ou três minutos. Se incomodar, deixe o mínimo em 1.

```text Manter uma tarefa sempre ligada, por mês
Fargate, CPU (ARM)      730 vCPU-hora  US$     40,66
Fargate, memória (ARM)  1.460 GB-hora  US$      8,94
----------------------------------------------------
Total do mês                           US$     49,60
```

## O teto é do banco

Sessenta trabalhadores são 60 consultas pesadas ao mesmo tempo. O teto de `max_capacity` não vem da fila: vem do que o banco aguenta **com os clientes usando**. Aponte os relatórios para uma [réplica de leitura](/conceitos/multi-az-e-replicas-de-leitura-no-rds) e suba o teto aos poucos, olhando o tempo de resposta do site.

## Os dois alarmes de gente

```hcl infra/escala.tf
resource "aws_cloudwatch_metric_alarm" "velho" {
  alarm_name          = "quitanda-relatorios-esperando-demais"
  namespace           = "AWS/SQS"
  metric_name         = "ApproximateAgeOfOldestMessage"
  dimensions          = { QueueName = aws_sqs_queue.trabalhos.name }
  comparison_operator = "GreaterThanThreshold"
  threshold           = 3600
  evaluation_periods  = 3
  period              = 300
  statistic           = "Maximum"
  alarm_actions       = [var.aviso]
}
```

O outro dispara com **qualquer** mensagem na fila de erros. A idade da mais velha pega o que o tamanho não mostra: três mensagens paradas desde ontem, porque nenhum trabalhador consegue nascer.

A seguir, [as planilhas](/conceitos/workers-na-aws-relatorios-pdfs-e-planilhas-em-massa).

> [!atencao] O trabalho venenoso
>
> Um relatório que sempre falha volta para a fila, ocupa um trabalhador, falha e volta. Com a fila de erros em 4 tentativas, ele sai do caminho. Sem ela, dez venenosos seguram dez trabalhadores o dia inteiro, e o serviço cresce para compensar.
