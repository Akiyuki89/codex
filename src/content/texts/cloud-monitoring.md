> [!definicao]
>
> O **Cloud Monitoring** guarda e mostra **métricas**: números medidos ao longo do tempo. Quantos pedidos, quanto demoraram, quanta memória sobra.

> [!analogia] O painel do carro
>
> Você não abre o capô a cada quilômetro. O **painel** mostra o que importa, e uma **luz** acende quando algo passa do limite. Mas o painel não diz **por que** esquentou. Para isso, abre-se o capô: são os registros.

```animacao
painel-do-carro
```

## De onde vêm os números

| Fonte | Precisa fazer algo? |
| --- | --- |
| Cloud Run, Cloud SQL, Pub/Sub, balanceador | Nada |
| VM, por fora: processador e rede | Nada |
| VM, por dentro: memória e disco cheio | Instalar o **Ops Agent** |
| GKE, no formato do Prometheus | Um `PodMonitoring` |
| O seu negócio: pedidos, carrinhos | Medir com OpenTelemetry |

## Perguntar em PromQL

As métricas do Google mudam um pouco de nome: `run.googleapis.com/request_count` vira `run_googleapis_com:request_count`.

```promql
# porcentagem de erros da API, em 5 minutos
100 * sum(rate(run_googleapis_com:request_count{service_name="api", response_code_class="5xx"}[5m]))
/ sum(rate(run_googleapis_com:request_count{service_name="api"}[5m]))
```

```promql
# 95% dos pedidos respondem em até quantos milissegundos?
histogram_quantile(0.95,
  sum by (le) (rate(run_googleapis_com:request_latencies_bucket{service_name="api"}[5m])))
```

## Olhar de fora

As métricas de dentro dizem que está tudo bem, e ninguém consegue abrir o site: o DNS venceu. Só quem testa **de fora** percebe.

```hcl de-fora.tf
resource "google_monitoring_uptime_check_config" "site" {
  display_name = "Site da loja"
  timeout      = "10s"
  period       = "60s"

  selected_regions = ["SOUTH_AMERICA", "USA", "EUROPE"]

  http_check {
    path         = "/saude"
    port         = 443
    use_ssl      = true
    validate_ssl = true # reclama também do certificado
  }

  monitored_resource {
    type = "uptime_url"
    labels = {
      project_id = "loja-prod"
      host       = "loja.example"
    }
  }

  content_matchers {
    content = "\"banco\":\"ok\""
    matcher = "CONTAINS_STRING"
  }
}
```

Para testar um caminho inteiro, como "buscar, pôr no carrinho e pagar", o **monitor sintético** roda um script com um navegador de verdade.

## Um painel que ajuda

Para cada serviço, quatro perguntas, os **sinais de ouro**:

| Sinal | Pergunta |
| --- | --- |
| **Tráfego** | Quanta gente está usando? |
| **Erros** | Quantos falham? |
| **Latência** | Quanto demora? Olhe o 95%, e não a média |
| **Saturação** | Quanto falta para encher? |

> [!nao] O painel com 60 gráficos
>
> Ninguém acha nada às 3h. Um painel por serviço, com seis gráficos, e o mais importante **no alto à esquerda**.

## Vários projetos

Crie um projeto só para observar, como `loja-observa`, e **acrescente** os outros ao escopo dele. Os dados continuam onde estão. Só a visão se junta.

```hcl escopo.tf
resource "google_monitoring_monitored_project" "producao" {
  metrics_scope = "locations/global/metricsScopes/loja-observa"
  name          = "loja-prod"
}
```

> [!atencao] Métrica com o número do cliente no rótulo
>
> Cada combinação de rótulos é uma **série** nova. Cem mil clientes viram cem mil séries, e a fatura acompanha. O rótulo serve para poucos valores: rota, região, versão. O cliente vai no registro ou no rastro.

> [!dominio]
>
> As métricas próprias do Google Cloud são de graça. As **suas** e as do Prometheus são cobradas pelo volume. Antes de ligar uma biblioteca que exporta mil métricas, filtre: um relatório de uso no próprio Monitoring mostra as que ninguém consulta há meses.
