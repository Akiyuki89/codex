> [!definicao]
>
> Uma **política de alerta** observa uma métrica ou um registro. Quando a condição se mantém por um tempo, abre um **incidente** e avisa pelos **canais** escolhidos.

> [!analogia] O alarme de fumaça
>
> Se ele toca a cada torrada, alguém **tira a pilha**. Se só toca com a casa em chamas, chega tarde. O bom alarme toca pouco, e, quando toca, **todo mundo levanta**.

```animacao
alarme-de-torrada
```

## Um alerta que se sustenta

```hcl alerta.tf
resource "google_monitoring_notification_channel" "plantao" {
  display_name = "Plantão"
  type         = "email"
  labels = {
    email_address = "plantao@loja.example"
  }
}

resource "google_monitoring_alert_policy" "erros" {
  display_name = "API: mais de 5% de erros"
  combiner     = "OR"
  severity     = "CRITICAL"

  conditions {
    display_name = "Erros acima de 5% por 5 minutos"
    condition_prometheus_query_language {
      query               = <<-EOT
        sum(rate(run_googleapis_com:request_count{service_name="api", response_code_class="5xx"}[5m]))
        / sum(rate(run_googleapis_com:request_count{service_name="api"}[5m])) > 0.05
        and sum(rate(run_googleapis_com:request_count{service_name="api"}[5m])) > 1
      EOT
      duration            = "300s"
      evaluation_interval = "60s"
    }
  }

  notification_channels = [google_monitoring_notification_channel.plantao.id]

  alert_strategy {
    auto_close = "3600s"
  }

  documentation {
    subject   = "API com erros"
    mime_type = "text/markdown"
    content   = <<-EOT
      **O cliente vê:** falha ao finalizar o pedido.

      1. Houve publicação na última hora? `gcloud run revisions list --service=api`
      2. Se sim, volte: `gcloud run services update-traffic api --to-revisions=ANTERIOR=100`
      3. O banco está de pé? Veja as conexões no painel "Banco".
    EOT
  }
}
```

Repare em três coisas: a condição precisa durar **5 minutos**, existe um **mínimo de tráfego**, e o texto diz **o que fazer**.

> [!atencao] 1 erro em 2 pedidos é 50%
>
> De madrugada, com pouca gente, uma falha qualquer dispara a porcentagem. É para isso que serve a linha do tráfego mínimo.

## Sintoma ou causa?

| Acorda alguém | Espera a manhã |
| --- | --- |
| O cliente não consegue comprar | Processador a 90% |
| Mensagem parada há mais de 10 minutos | Disco vai encher em 4 dias |
| Site fora do ar, visto de fora | Uma réplica a menos |

Processador a 90% com o site rápido é dinheiro **bem gasto**.

## O silêncio também fala

O relatório que não rodou não gera erro nenhum. Alerte pela **ausência**:

```hcl silencio.tf
resource "google_monitoring_alert_policy" "relatorio" {
  display_name = "Relatório diário não rodou"
  combiner     = "OR"

  conditions {
    display_name = "Nenhuma execução com sucesso em 23 horas"
    condition_absent {
      filter   = "resource.type = \"cloud_run_job\" AND resource.labels.job_name = \"relatorio-diario\" AND metric.type = \"run.googleapis.com/job/completed_execution_count\" AND metric.labels.result = \"succeeded\""
      duration = "82800s"
      aggregations {
        alignment_period   = "3600s"
        per_series_aligner = "ALIGN_DELTA"
      }
    }
  }

  notification_channels = [google_monitoring_notification_channel.plantao.id]
}
```

> [!atencao] Mais de um dia exige outro caminho
>
> A condição de ausência enxerga no máximo **um dia**. Para uma tarefa semanal, faça o próprio job gravar uma métrica com o horário do último sucesso, e alerte quando ela ficar velha.

> [!nao] Canal com trezentos avisos por dia
>
> Ninguém lê, e o aviso certo passa no meio. Uma vez por mês, olhe a lista: o que tocou e **não gerou ação** é ajustado ou apagado.

> [!dominio]
>
> Um aviso só por e-mail não acorda ninguém. Ligue o Slack para o time e uma ferramenta de plantão, como o PagerDuty, para o que é crítico. E **teste o caminho inteiro**: um alerta de mentira, por mês, que alguém precisa atender de verdade. O canal quebrado só aparece no dia errado.
