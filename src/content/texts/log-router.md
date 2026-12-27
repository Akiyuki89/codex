> [!definicao]
>
> O **Log Router** decide o destino de cada registro. Ele compara a entrada com os **sinks**, as regras de encaminhamento, e a copia para onde cada uma mandar.

> [!analogia] A triagem dos correios
>
> Cada carta passa por **todas** as mesas. A do jurídico tira uma cópia do que é dela. A do arquivo, outra. E a mesa do lixo **descarta** os panfletos, antes que ocupem espaço.

```animacao
triagem-do-correio
```

## Os destinos

| Destino | Para |
| --- | --- |
| **Bucket de registros** | Pesquisar no dia a dia, com SQL |
| **Cloud Storage** | Guardar por anos, barato |
| **BigQuery** | Cruzar com dados do negócio |
| **Pub/Sub** | Mandar para fora, como um SIEM |

Todo projeto já nasce com dois buckets: `_Required`, com a auditoria, por 400 dias e sem opção de mudar, e `_Default`, com o resto, por 30.

## Menos barulho, mais guarda

```hcl roteamento.tf
# 1. um bucket próprio para a loja, com SQL e 90 dias
resource "google_logging_project_bucket_config" "loja" {
  project          = "loja-prod"
  location         = "southamerica-east1"
  bucket_id        = "loja"
  retention_days   = 90
  enable_analytics = true
}

# 2. tudo da aplicação vai para ele, menos o ruído
resource "google_logging_project_sink" "loja" {
  name                   = "aplicacao"
  destination            = "logging.googleapis.com/${google_logging_project_bucket_config.loja.id}"
  filter                 = "resource.type=\"cloud_run_revision\""
  unique_writer_identity = true

  exclusions {
    name   = "saude"
    filter = "httpRequest.requestUrl:\"/saude\""
  }
  # das leituras com sucesso, guarda 1 em cada 10
  exclusions {
    name   = "amostra"
    filter = "httpRequest.status=200 AND httpRequest.requestMethod=\"GET\" AND sample(insertId, 0.9)"
  }
}

# 3. erros também seguem para o BigQuery
resource "google_bigquery_dataset" "registros" {
  dataset_id = "registros"
  location   = "southamerica-east1"
}

resource "google_logging_project_sink" "erros" {
  name                   = "erros-no-bigquery"
  destination            = "bigquery.googleapis.com/${google_bigquery_dataset.registros.id}"
  filter                 = "severity>=ERROR"
  unique_writer_identity = true

  bigquery_options {
    use_partitioned_tables = true
  }
}

resource "google_bigquery_dataset_iam_member" "erros" {
  dataset_id = google_bigquery_dataset.registros.dataset_id
  role       = "roles/bigquery.dataEditor"
  member     = google_logging_project_sink.erros.writer_identity
}
```

> [!atencao] O sink existe, e nada chega
>
> Falta a permissão da **identidade do sink** no destino. O roteador não mostra erro na sua tela: ele manda um e-mail aos donos do projeto e registra a falha. O último recurso do exemplo é o que todos esquecem.

> [!atencao] Pagou duas vezes
>
> Criou o bucket `loja` e não mexeu no `_Default`: cada linha é guardada **nos dois**. Exclua do sink `_Default` o que já vai para o seu.

> [!atencao] Excluído não volta
>
> A exclusão acontece antes de guardar. No dia do problema, aquela linha **não existe**. Amostre o que tem sucesso, e nunca exclua erros.

## Guardar tudo da empresa

Um sink na **organização**, com `include_children = true`, recolhe os registros de todos os projetos em um lugar só. É assim que se monta a [auditoria central](/conceitos/cloud-audit-logs).

> [!dominio]
>
> A métrica baseada em registro é calculada no roteador, e **conta também o que foi excluído**. Dá para jogar fora 100% das linhas de sucesso e ainda ter o gráfico com o total certo. É o truque que mais reduz a fatura sem perder informação.
