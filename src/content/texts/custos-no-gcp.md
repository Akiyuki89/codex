> [!definicao]
>
> **FinOps** é tratar o custo como parte do trabalho de engenharia: ver, explicar e decidir. No Google Cloud, tudo parte da **conta de faturamento**, que paga por um ou mais projetos.

> [!analogia] A conta de luz por cômodo
>
> O total subiu 40%. Foi o **chuveiro**, o ar-condicionado ou a geladeira velha? Com um medidor em **cada cômodo**, a conversa muda de "gastem menos!" para "o ar do quarto fica ligado de dia".

```animacao
medidor-por-comodo
```

## Três coisas para o primeiro dia

```hcl cobranca.tf
# 1. avisar antes do susto
resource "google_billing_budget" "loja" {
  billing_account = data.google_billing_account.loja.id
  display_name    = "Loja: produção"

  budget_filter {
    projects               = ["projects/123456789012"]
    credit_types_treatment = "INCLUDE_ALL_CREDITS"
  }

  amount {
    specified_amount {
      currency_code = "BRL"
      units         = "8000"
    }
  }

  threshold_rules {
    threshold_percent = 0.5
  }
  threshold_rules {
    threshold_percent = 0.9
  }
  # no ritmo atual, vai passar?
  threshold_rules {
    threshold_percent = 1.0
    spend_basis       = "FORECASTED_SPEND"
  }

  all_updates_rule {
    monitoring_notification_channels = [google_monitoring_notification_channel.plantao.id]
  }
}

# 2. onde a cobrança detalhada vai morar
resource "google_bigquery_dataset" "cobranca" {
  dataset_id = "cobranca"
  location   = "US" # uma multirregião traz também o mês anterior
}
```

A **exportação** em si liga-se no painel, em *Billing → Billing export*. O terceiro passo são os [labels](/conceitos/labels-e-tags-no-gcp): `time`, `ambiente` e `sistema` em tudo.

> [!nao] "Tenho orçamento, estou protegido"
>
> O orçamento **avisa**. A máquina continua ligada, e a fatura continua subindo. Além disso, os dados chegam com **horas de atraso**. O que limita de verdade são as cotas, o máximo de cópias e o teto por consulta no BigQuery.

## Perguntar à própria conta

```sql
-- por time e serviço, neste mês, já com os descontos
SELECT
  IFNULL((SELECT value FROM UNNEST(labels) WHERE key = 'time'), 'SEM DONO') AS time,
  service.description AS servico,
  ROUND(SUM(cost) + SUM(IFNULL((SELECT SUM(c.amount) FROM UNNEST(credits) AS c), 0)), 2) AS reais
FROM `loja-custos.cobranca.gcp_billing_export_v1_01ABCD_234567_89EFGH`
WHERE invoice.month = FORMAT_DATE('%Y%m', CURRENT_DATE('America/Sao_Paulo'))
GROUP BY time, servico
HAVING reais > 1
ORDER BY reais DESC;
```

A linha **SEM DONO** é a sua primeira meta. Enquanto ela for grande, nenhum número por time é confiável.

> [!atencao] O nome do recurso não aparece
>
> A exportação padrão para no serviço. Para saber **qual** disco ou **qual** serviço do Cloud Run, ligue também a **detalhada**.

## O número que importa

O total subiu 30%. Isso é bom ou ruim? Se os pedidos subiram 60%, é **ótimo**.

| | Novembro | Dezembro |
| --- | --- | --- |
| Conta | R$ 10.000 | R$ 13.000 |
| Pedidos | 50.000 | 80.000 |
| **Custo por pedido** | **R$ 0,20** | **R$ 0,16** |

## As surpresas mais comuns

| Surpresa | Por quê |
| --- | --- |
| **Saída para a internet** | Cerca de US$ 0,19 por GB em São Paulo |
| **Cloud NAT** | Cobra também por GB que passa, até o que vai para o próprio Google |
| **Registros** | O volume que entra, e não o que fica guardado |
| **Tráfego entre zonas** | Um centavo por GB parece nada, até serem 50 TB |
| **IP reservado sem uso** | Custa o triplo de um em uso |
| **Ambiente de teste** | Ligado de noite e no fim de semana: 70% das horas |

> [!dominio]
>
> Mande a cada time, toda segunda, **três linhas**: quanto gastou, quanto mudou e o que mais mudou. Sem cobrança e sem reunião. A maior parte do desperdício some só porque alguém, enfim, viu.
