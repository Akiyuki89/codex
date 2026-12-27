> [!definicao]
>
> São dois serviços de **mover e guardar**. O **Storage Transfer Service** copia grandes volumes de arquivos. O **Backup and DR** faz cópias de VMs, discos e bancos e as guarda em um **cofre**.

> [!analogia] A transportadora e o banco
>
> A **transportadora** leva a mudança, confere caixa por caixa e volta para buscar a que faltou. O **cofre do banco** guarda os documentos: mesmo que alguém roube a sua chave de casa, não abre antes da data.

```animacao
transportadora-e-cofre
```

## Copiar muitos dados

| Quanto | Ferramenta |
| --- | --- |
| Até 1 TB | `gcloud storage cp` ou `rsync` |
| Mais de 1 TB, ou todo dia | **Storage Transfer Service** |
| Centenas de TB com internet lenta | **Transfer Appliance**: um equipamento que vai pelo correio |

```text
Quanto demora mandar 100 TB?

100 Mb/s  →  uns 100 dias
1 Gb/s    →  uns 10 dias
10 Gb/s   →  1 dia
```

## De outra nuvem, toda noite

```hcl transferencia.tf
data "google_storage_transfer_project_service_account" "sts" {}

resource "google_storage_bucket" "destino" {
  name                        = "loja-prod-vindo-da-aws"
  location                    = "southamerica-east1"
  uniform_bucket_level_access = true
}

resource "google_storage_bucket_iam_member" "sts" {
  for_each = toset(["roles/storage.objectAdmin", "roles/storage.legacyBucketReader"])
  bucket   = google_storage_bucket.destino.name
  role     = each.key
  member   = "serviceAccount:${data.google_storage_transfer_project_service_account.sts.email}"
}

resource "google_storage_transfer_job" "da_aws" {
  description = "Fotos da AWS, toda noite"

  transfer_spec {
    aws_s3_data_source {
      bucket_name = "loja-fotos-aws"
      # papel da AWS que confia no Google: sem chave guardada
      role_arn = "arn:aws:iam::123456789012:role/transferencia-google"
    }
    gcs_data_sink {
      bucket_name = google_storage_bucket.destino.name
    }
    transfer_options {
      overwrite_when                            = "DIFFERENT"
      delete_objects_from_source_after_transfer = false
    }
  }

  schedule {
    schedule_start_date {
      year  = 2027
      month = 1
      day   = 4
    }
    start_time_of_day {
      hours   = 5
      minutes = 0
      seconds = 0
      nanos   = 0
    }
  }

  depends_on = [google_storage_bucket_iam_member.sts]
}
```

> [!atencao] A conta da mudança vem da casa antiga
>
> O Google não cobra a entrada. Mas a outra nuvem cobra a **saída**, por GB. Para dezenas de terabytes, isso pode ser o maior custo do projeto. Peça a isenção: a AWS, a Azure e o Google têm programas para quem está saindo.

## O cofre de cópias

```hcl cofre.tf
resource "google_backup_dr_backup_vault" "loja" {
  backup_vault_id = "loja"
  location        = "us-east1" # longe da produção
  description     = "Cópias que ninguém apaga antes da hora"

  # 14 dias, no mínimo, para toda cópia que entrar
  backup_minimum_enforced_retention_duration = "1209600s"
}

resource "google_backup_dr_backup_plan" "vms" {
  backup_plan_id = "vms-diario"
  location       = "southamerica-east1"
  resource_type  = "compute.googleapis.com/Instance"
  backup_vault   = google_backup_dr_backup_vault.loja.id

  backup_rules {
    rule_id               = "diario"
    backup_retention_days = 30

    standard_schedule {
      recurrence_type = "DAILY"
      time_zone       = "America/Sao_Paulo"
      backup_window {
        start_hour_of_day = 1
        end_hour_of_day   = 7
      }
    }
  }
}
```

| | Snapshot agendado | Backup and DR |
| --- | --- | --- |
| Onde fica | No seu projeto | Em um **cofre isolado** |
| Um administrador apaga | Sim | **Não**, antes do prazo |
| Cobre | Discos | VMs, discos, Filestore, Cloud SQL, AlloyDB, Oracle |

> [!sim] Pense no invasor, e não só no acidente
>
> O primeiro passo de um sequestro de dados é **apagar as cópias**. Se quem administra a produção também consegue apagar o backup, você não tem backup contra esse caso.

> [!dominio]
>
> A regra **3-2-1** continua valendo: três cópias, em dois lugares diferentes, uma delas fora do alcance de quem opera. No Google Cloud, isso vira: o dado, o snapshot na região e o cofre em outra região, com outros donos.
