> [!definicao]
>
> Um **SLO** é uma meta de confiabilidade: "99,9% dos pedidos respondem bem, em 30 dias". O 0,1% restante é o **orçamento de erro**: a falha que você **pode** gastar.

> [!analogia] A mesada
>
> Você recebe **43 minutos** de falha por mês. Pode gastar em um lançamento arriscado ou em uma manutenção. Se torrou tudo no **dia 5**, o resto do mês é em casa, consertando. Se sobra sempre, você está sendo **medroso** demais.

```animacao
mesada-de-erro
```

## As três letras

| | O que é | Exemplo |
| --- | --- | --- |
| **SLI** | A medida | Pedidos bons ÷ pedidos totais |
| **SLO** | A meta interna | 99,9% em 30 dias |
| **SLA** | A promessa em contrato, com multa | 99,5% |

O SLO é mais apertado que o SLA: você quer descobrir antes do cliente.

## Quanto dá para falhar

| Meta | Em 30 dias |
| --- | --- |
| 99% | 7 horas e 12 minutos |
| 99,9% | 43 minutos |
| 99,99% | 4 minutos |

> [!atencao] Cada nove a mais custa caro
>
> 99,99% exige trocar tudo sem ninguém perceber, em 4 minutos por mês. Se a internet do cliente falha mais do que isso, ele **nem nota** a diferença.

## Criar

```hcl slo.tf
resource "google_monitoring_custom_service" "api" {
  service_id   = "loja-api"
  display_name = "API da loja"
}

resource "google_monitoring_slo" "disponivel" {
  service             = google_monitoring_custom_service.api.service_id
  slo_id              = "disponivel"
  display_name        = "99,9% dos pedidos sem erro, em 30 dias"
  goal                = 0.999
  rolling_period_days = 30

  request_based_sli {
    good_total_ratio {
      total_service_filter = "resource.type=\"cloud_run_revision\" AND resource.labels.service_name=\"api\" AND metric.type=\"run.googleapis.com/request_count\""
      bad_service_filter   = "resource.type=\"cloud_run_revision\" AND resource.labels.service_name=\"api\" AND metric.type=\"run.googleapis.com/request_count\" AND metric.labels.response_code_class=\"5xx\""
    }
  }
}

# no ritmo atual, o mês inteiro acaba em 2 dias
resource "google_monitoring_alert_policy" "queima" {
  display_name = "Orçamento de erro queimando rápido"
  combiner     = "AND"
  severity     = "CRITICAL"

  dynamic "conditions" {
    for_each = { longa = "3600s", curta = "300s" }
    content {
      display_name = "Queima acima de 14,4 na janela ${conditions.key}"
      condition_threshold {
        filter          = "select_slo_burn_rate(\"${google_monitoring_slo.disponivel.id}\", \"${conditions.value}\")"
        comparison      = "COMPARISON_GT"
        threshold_value = 14.4
        duration        = "0s"
      }
    }
  }

  notification_channels = [google_monitoring_notification_channel.plantao.id]
}
```

## A velocidade de queima

**1** quer dizer: neste ritmo, o orçamento acaba exatamente no fim do mês.

| Queima | O orçamento de 30 dias acaba em | Ação |
| --- | --- | --- |
| 14,4 | 2 dias | Acorda alguém |
| 6 | 5 dias | Avisa hoje |
| 1 | 30 dias | Normal |

As duas janelas juntas evitam dois erros: a longa confirma que é **sério**, e a curta, que **ainda** está acontecendo.

> [!sim] Combine a regra antes
>
> "Acabou o orçamento, só sobe correção, até recuperar." Escrita e assinada por produto e engenharia **em um dia calmo**. Sem esse acordo, o SLO é só um gráfico.

> [!nao] Meta tirada do nada
>
> Olhe os últimos três meses. Se você entrega 99,7%, comece com 99,5%, melhore e aperte. Uma meta que estoura toda semana é ignorada na segunda.

> [!dominio]
>
> Meça onde o **cliente** sente. Os erros contados pela API não veem o pedido que nem chegou nela, porque o balanceador recusou. Sempre que der, tire o SLI do **balanceador**, que é o ponto mais próximo de quem usa.
