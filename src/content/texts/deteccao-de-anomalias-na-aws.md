> [!definicao]
>
> O **AWS Cost Anomaly Detection** aprende quanto você costuma gastar em cada serviço e **avisa quando um dia sai do padrão**. Você não precisa dizer o que é normal.

> [!analogia] A vizinha que repara
>
> A dona Lourdes mora em frente há vinte anos. Ela sabe que a luz da Jandira acende às 5h, que domingo tem carro na porta e que terça não tem. Quando a luz ficou acesa às **2h de uma terça**, ela ligou: "está tudo bem aí?". Ninguém entregou a ela uma lista de horários. Ela **reparou**.

```animacao
vizinha-que-repara-aws
```

## Por que o orçamento chega tarde

Com o [AWS Budgets](/conceitos/alertas-de-custo-com-aws-budgets) em US$ 1.200, o aviso toca quando o total chega lá. Um vazamento que começou no dia 14 só aparece perto do fim do mês. Um detector olha **cada linha, cada dia**.

Vamos comparar os dois na fatura de exemplo. O detector abaixo é bem mais ingênuo que o da AWS: para cada dia, olha os mesmos dias da semana das quatro semanas anteriores.

```py vigia.py
import csv, statistics
from collections import defaultdict
from datetime import date, timedelta

dia_serv = defaultdict(float)
for l in csv.DictReader(open("fatura.csv")):
    if l["line_item_line_item_type"] == "Usage":
        dia = date.fromisoformat(l["line_item_usage_start_date"][:10])
        dia_serv[dia, l["line_item_usage_type"]] += float(l["line_item_unblended_cost"])

def custo(dia, serv): return dia_serv[dia, serv]
servicos = sorted({s for _, s in dia_serv})

avisado, soma, orcamento = {}, 0, None
dia = date(2026, 12, 1)
while dia.month == 12:
    for s in servicos:
        antes = [custo(dia - timedelta(7 * k), s) for k in range(1, 5)]
        normal = statistics.median(antes)
        if custo(dia, s) - normal > 3 and custo(dia, s) > 1.25 * normal and s not in avisado:
            avisado[s] = dia
            print(f"{dia:%d/%m}  vigia: {s[5:]} gastou US$ {custo(dia, s):.2f}; o normal é US$ {normal:.2f}")
        soma += custo(dia, s)
    if soma > 1200 and not orcamento:
        orcamento = dia; print(f"{dia:%d/%m}  orçamento: o total do mês passou de US$ 1.200")
    dia += timedelta(1)
print(f"total de dezembro: US$ {soma:.0f}")
```

```text os dois avisos, no mesmo mês
04/12  vigia: BoxUsage:m7i.large gastou US$ 3.86; o normal é US$ 0.00
14/12  vigia: NatGateway-Bytes gastou US$ 10.96; o normal é US$ 2.36
29/12  orçamento: o total do mês passou de US$ 1.200
total de dezembro: US$ 1329
```

O vigia tocou no dia em que alguém esqueceu uma máquina ligada no teste, e de novo no dia em que o NAT disparou. O orçamento tocou no dia 29, quando o dinheiro já tinha ido.

Repare na condição dupla do programa: passar de US$ 3 **e** passar de 25%. Uma só gera alarme falso. US$ 0,02 que vira US$ 0,06 triplicou, e ninguém se importa.

## Ligar

Desde 2023, quem ativa o Cost Explorer ganha um monitor por serviço e um resumo diário. Para criar o seu:

```hcl main.tf
terraform {
  required_providers { aws = { source = "hashicorp/aws" } }
}
provider "aws" {}

resource "aws_ce_anomaly_monitor" "servicos" {
  name              = "por-servico"
  monitor_type      = "DIMENSIONAL"
  monitor_dimension = "SERVICE"
}

resource "aws_ce_anomaly_subscription" "time" {
  name             = "avisar-plataforma"
  frequency        = "DAILY"
  monitor_arn_list = [aws_ce_anomaly_monitor.servicos.arn]

  subscriber {
    type    = "EMAIL"
    address = "nuvem@quitanda.example"
  }

  threshold_expression {
    and {
      dimension {
        key           = "ANOMALY_TOTAL_IMPACT_ABSOLUTE"
        match_options = ["GREATER_THAN_OR_EQUAL"]
        values        = ["10"]
      }
    }
    and {
      dimension {
        key           = "ANOMALY_TOTAL_IMPACT_PERCENTAGE"
        match_options = ["GREATER_THAN_OR_EQUAL"]
        values        = ["25"]
      }
    }
  }
}
```

```text conferência do arquivo
Success! The configuration is valid.
```

Avisa quando o estrago passar de US$ 10 **e** de 25%. Para aviso na hora, a frequência `IMMEDIATE` exige um tópico do [SNS](/conceitos/topicos-e-assinaturas-no-sns) em vez de e-mail.

## O que vigiar

| Monitor | Pega |
|---|---|
| Por serviço | o básico, para qualquer conta |
| Por conta | a conta de teste que virou produção |
| Por etiqueta | o time cujo gasto fugiu |
| Por categoria de custo | um produto inteiro |

Desde novembro de 2025, um único monitor gerenciado acompanha todas as contas, ou todos os valores de uma etiqueta, e inclui os novos sozinho.

## O que ele não faz

- **Não é imediato.** Roda cerca de três vezes por dia, com dados que atrasam até 24 horas.
- **Não conhece serviço novo.** Ele precisa de dez dias de histórico de cada serviço.
- **Não percebe o lento.** Um gasto que cresce 2% por semana vira o novo normal. Para esse, a comparação de mês com mês.
- **Não desliga nada.**

## Recebeu o aviso

O e-mail traz serviço, conta, região e tipo de uso mais prováveis. Responda uma destas, na própria tela, porque isso **ensina** o modelo:

| Resposta | Quando |
|---|---|
| Problema de verdade | vazamento, esquecimento, erro |
| Falso alarme | o padrão era esperado |
| Não é problema | promoção, teste de carga combinado |

> [!atencao] Cinquenta avisos por dia
>
> Limite em US$ 1, para "não perder nada". Em duas semanas, o time cria um filtro que joga tudo no lixo, e o aviso de US$ 3.000 vai junto. Comece com 5% da conta mensal e diminua só enquanto cada aviso ainda for lido.
