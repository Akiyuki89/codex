> [!definicao]
>
> O **Cloud Logging** recebe, guarda e pesquisa **registros** de tudo o que roda no Google Cloud. Cada entrada tem horário, origem, gravidade e conteúdo.

> [!analogia] O diário de bordo do navio
>
> "14h02: vento forte." "14h05: vela rasgada." Quando algo dá errado, volta-se ao diário. Mas só ajuda se foi escrito **com clareza**. "Deu ruim aqui" não serve a ninguém.

```animacao
diario-de-bordo
```

## Escrever bem

No Cloud Run e no GKE, basta imprimir **JSON em uma linha**. Alguns campos têm significado especial:

```ts registro.ts
type Gravidade = "DEBUG" | "INFO" | "WARNING" | "ERROR";

export function registrar(
  severity: Gravidade,
  message: string,
  campos: Record<string, unknown> = {},
  cabecalho?: string, // o "traceparent" do pedido
) {
  const [, trace, span] = cabecalho?.split("-") ?? [];
  console.log(
    JSON.stringify({
      severity,
      message,
      ...campos,
      // liga esta linha ao rastro do pedido
      ...(trace && {
        "logging.googleapis.com/trace": `projects/loja-prod/traces/${trace}`,
        "logging.googleapis.com/spanId": span,
      }),
    }),
  );
}

registrar("ERROR", "pagamento recusado", { pedido: "8412", motivo: "saldo" });
```

| Ruim | Bom |
| --- | --- |
| `Erro no pedido 8412!!` | `{"severity":"ERROR","message":"pagamento recusado","pedido":"8412"}` |

> [!nao] Senha e CPF no registro
>
> O registro é copiado, exportado e lido por muita gente. Não imprima o corpo inteiro do pedido "para ajudar". Escolha os campos.

## Procurar

```text
resource.type="cloud_run_revision"
resource.labels.service_name="api"
severity>=ERROR
jsonPayload.pedido="8412"
timestamp>="2026-12-26T17:00:00Z"
```

```bash
gcloud logging read \
  'resource.type="cloud_run_revision" AND severity>=ERROR AND jsonPayload.pedido="8412"' \
  --freshness=2h --limit=20

# acompanhar ao vivo
gcloud beta run services logs tail api --region=southamerica-east1
```

> [!atencao] Comece pelo recurso e pelo horário
>
> Uma busca solta por uma palavra varre tudo e demora. Com `resource.type` e um intervalo de tempo, a mesma busca volta em um segundo.

## Perguntar em SQL

Ligue a análise no *bucket* de registros, e ele aceita SQL:

```sql
SELECT
  JSON_VALUE(json_payload.motivo) AS motivo,
  COUNT(*) AS vezes
FROM `loja-prod.global._Default._Default`
WHERE timestamp > TIMESTAMP_SUB(CURRENT_TIMESTAMP(), INTERVAL 1 DAY)
  AND severity = 'ERROR'
GROUP BY motivo
ORDER BY vezes DESC;
```

## Um número a partir do texto

Uma **métrica baseada em registro** conta as linhas que combinam com um filtro, e dela sai um gráfico ou alerta:

```hcl metrica.tf
resource "google_logging_metric" "recusados" {
  name   = "pagamentos-recusados"
  filter = "resource.type=\"cloud_run_revision\" AND jsonPayload.message=\"pagamento recusado\""

  metric_descriptor {
    metric_kind = "DELTA"
    value_type  = "INT64"
    labels {
      key        = "motivo"
      value_type = "STRING"
    }
  }
  label_extractors = {
    motivo = "EXTRACT(jsonPayload.motivo)"
  }
}
```

## Error Reporting

Ele lê os registros com pilha de erro e **agrupa**: "este erro aconteceu 4.120 vezes, começou às 14h, atinge 300 usuários". Para funcionar, imprima o `stack` inteiro do erro, e não só a mensagem.

> [!dominio]
>
> Guardar é barato, **receber** é caro: a conta principal é pelo volume que entra. O maior vilão costuma ser uma linha por pedido de verificação de saúde, a cada segundo, em cada cópia. Exclua isso no [Log Router](/conceitos/log-router), antes de pensar em baixar a retenção.
