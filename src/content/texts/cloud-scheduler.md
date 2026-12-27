> [!definicao]
>
> O **Cloud Scheduler** dispara uma chamada em horários definidos por uma expressão **cron**. É o `cron` do Linux, sem um servidor para manter.

> [!analogia] O despertador
>
> Ele toca às 7h, todo dia. Não escova os seus dentes nem confere se você levantou. E, se ninguém ouviu, dá para configurar a **soneca**: tocar de novo em cinco minutos.

```animacao
despertador-do-gcp
```

## Chamar um job toda madrugada

```hcl agenda.tf
resource "google_cloud_scheduler_job" "relatorio" {
  name             = "relatorio-diario"
  region           = "southamerica-east1"
  schedule         = "30 3 * * *"
  time_zone        = "America/Sao_Paulo"
  attempt_deadline = "320s"

  # a soneca: até 3 novas tentativas
  retry_config {
    retry_count          = 3
    min_backoff_duration = "30s"
    max_backoff_duration = "300s"
  }

  http_target {
    http_method = "POST"
    uri         = "https://run.googleapis.com/v2/${google_cloud_run_v2_job.relatorio.id}:run"

    # API do Google: token de acesso
    oauth_token {
      service_account_email = google_service_account.agenda.email
    }
  }
}

resource "google_service_account" "agenda" {
  account_id = "loja-agenda"
}

resource "google_cloud_run_v2_job_iam_member" "agenda" {
  name     = google_cloud_run_v2_job.relatorio.name
  location = google_cloud_run_v2_job.relatorio.location
  role     = "roles/run.invoker"
  member   = google_service_account.agenda.member
}
```

| Destino | Autenticação |
| --- | --- |
| Uma **API do Google**, em `googleapis.com` | `oauth_token` |
| O **seu** serviço no Cloud Run | `oidc_token` |

> [!atencao] Erro 401 ou 403 com tudo certo
>
> Quase sempre o tipo de token está trocado. O segundo suspeito é a conta de serviço sem o papel de invocar.

## Ler um cron

```text
┌ minuto   ┌ hora   ┌ dia do mês   ┌ mês   ┌ dia da semana
30         3        *              *       *       todo dia, às 3h30
0          9        *              *       1-5     dias úteis, às 9h
*/15       *        *              *       *       a cada 15 minutos
0          8        1              *       *       dia 1º, às 8h
```

```bash
# não espere a madrugada para descobrir que falha
gcloud scheduler jobs run relatorio-diario --location=southamerica-east1
```

> [!sim] Evite a hora cheia
>
> Metade do mundo agenda para as 0h em ponto. Às 3h37, o banco, a rede e as cotas estão mais livres.

> [!atencao] Toca duas vezes, de vez em quando
>
> A garantia é **pelo menos uma vez**. Se o relatório manda e-mail, grave que o de hoje já foi enviado e confira antes.

> [!dominio]
>
> O perigo do agendamento é o **silêncio**: o relatório para de sair, e ninguém percebe por três semanas. Alerte pela **falta** do resultado, e não só pelo erro. No Cloud Monitoring, crie um alerta de ausência na métrica de execuções concluídas do job.
