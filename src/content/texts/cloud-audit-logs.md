> [!definicao]
>
> Os **Cloud Audit Logs** registram as chamadas feitas aos serviços do Google Cloud. Tudo passa por uma API, e por isso quase tudo deixa rastro: no painel, no `gcloud`, no Terraform.

> [!analogia] O livro de visitas da portaria
>
> Todo mundo que **mexe** em algo assina, e a página é numerada: ninguém arranca. Quem só **olhou** não assina, a não ser que você peça. No dia do sumiço, é no livro que se procura.

```animacao
livro-da-portaria
```

## Os quatro tipos

| Registro | O que tem | Vem ligado? | Guarda por |
| --- | --- | --- | --- |
| **Atividade administrativa** | Criou, mudou, apagou | **Sempre** | 400 dias |
| **Evento do sistema** | O que o próprio Google fez | Sempre | 400 dias |
| **Acesso a dados** | Leu um objeto, abriu um segredo | **Não**, exceto BigQuery | 30 dias, ajustável |
| **Política negada** | Barrado pelo perímetro ou por política | Sim | 30 dias, ajustável |

## Achar quem apagou

```bash
gcloud logging read '
  logName:"cloudaudit.googleapis.com%2Factivity"
  protoPayload.methodName:"delete"
  protoPayload.resourceName:"loja-prod-fotos"
' --freshness=7d --limit=10 \
  --format="table(timestamp, protoPayload.authenticationInfo.principalEmail, protoPayload.methodName, protoPayload.requestMetadata.callerIp)"
```

O campo `principalEmail` traz a pessoa ou a conta de serviço. Se foi uma conta usada por outra, por [personificação](/conceitos/impersonation-no-gcp), o campo `serviceAccountDelegationInfo` mostra **quem estava por trás**.

## Ligar os acessos a dados onde importa

```hcl auditoria.tf
# quem leu segredos
resource "google_project_iam_audit_config" "segredos" {
  project = "loja-prod"
  service = "secretmanager.googleapis.com"

  audit_log_config {
    log_type = "DATA_READ"
  }
}

# quem leu e gravou arquivos, menos a própria API
resource "google_project_iam_audit_config" "arquivos" {
  project = "loja-prod"
  service = "storage.googleapis.com"

  audit_log_config {
    log_type = "DATA_READ"
    exempted_members = [
      google_service_account.api.member,
    ]
  }
  audit_log_config {
    log_type = "DATA_WRITE"
  }
}
```

> [!atencao] Ligar tudo em tudo
>
> Cada foto aberta por um cliente vira uma linha. Em um site movimentado, os registros podem custar mais do que o próprio armazenamento. Ligue em segredos, chaves e dados pessoais, e **isente** a aplicação que lê o tempo todo.

## Uma cópia fora de alcance

```hcl cofre-de-registros.tf
resource "google_logging_organization_sink" "auditoria" {
  name             = "auditoria-central"
  org_id           = "123456789012"
  include_children = true # todos os projetos, até os que ainda não existem

  destination = "storage.googleapis.com/${google_storage_bucket.livro.name}"
  filter      = "logName:\"cloudaudit.googleapis.com\""
}

resource "google_storage_bucket" "livro" {
  name                        = "loja-seguranca-livro"
  location                    = "southamerica-east1"
  uniform_bucket_level_access = true

  retention_policy {
    retention_period = 63072000 # 2 anos
  }
}

resource "google_storage_bucket_iam_member" "livro" {
  bucket = google_storage_bucket.livro.name
  role   = "roles/storage.objectCreator"
  member = google_logging_organization_sink.auditoria.writer_identity
}
```

> [!sim] O bucket mora em outro projeto
>
> Um projeto só da segurança, onde quem administra a produção **não** tem permissão. Se a mesma pessoa pode fazer e apagar o registro, ele não prova nada.

> [!dominio]
>
> Leia os registros **antes** do incidente. Uma vez por mês, faça uma pergunta ao livro: "quem deu papel de administrador?", "quem criou chave de conta de serviço?". Em meia hora, você aprende a consulta que vai precisar às 3h da manhã, e de vez em quando descobre uma surpresa.
