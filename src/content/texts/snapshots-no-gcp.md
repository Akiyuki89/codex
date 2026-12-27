> [!definicao]
>
> Um **snapshot** é a fotografia de um disco em um instante. Com ele, você cria um disco novo igual ao daquele momento.

> [!analogia] Fotografar o caderno
>
> Toda noite, você fotografa **só as páginas que mudaram**. Para refazer o caderno de terça, junta as fotos até terça.
>
> E as fotos ficam na casa da sua mãe, não na mesma mochila. Se perder a mochila, perdeu só o caderno.

```animacao
so-as-paginas-novas
```

## Quatro coisas parecidas

| | O que guarda | Para |
| --- | --- | --- |
| **Snapshot** | Um disco | Backup do dia a dia |
| **Instant snapshot** | Um disco, na mesma zona | Voltar atrás logo depois de uma mudança |
| **Imagem** | Um disco de partida | Criar muitas VMs iguais |
| **Machine image** | A VM inteira: discos, configuração, rede | Clonar ou guardar uma máquina completa |

> [!atencao] O instant snapshot morre com o disco
>
> Ele é ótimo antes de uma atualização arriscada. Mas mora no mesmo lugar e some se o disco for apagado. Backup é o comum.

## Agendar

```hcl agenda.tf
resource "google_compute_resource_policy" "diario" {
  name   = "backup-diario"
  region = "southamerica-east1"

  snapshot_schedule_policy {
    schedule {
      daily_schedule {
        days_in_cycle = 1
        start_time    = "05:00" # em UTC: 2h em Brasília
      }
    }

    retention_policy {
      max_retention_days    = 14
      on_source_disk_delete = "KEEP_AUTO_SNAPSHOTS"
    }

    snapshot_properties {
      storage_locations = ["southamerica-east1"]
      labels = {
        origem = "agenda"
      }
    }
  }
}

resource "google_compute_disk_resource_policy_attachment" "banco" {
  name = google_compute_resource_policy.diario.name
  disk = google_compute_disk.banco.name
  zone = "southamerica-east1-a"
}
```

`KEEP_AUTO_SNAPSHOTS` é a linha que salva o emprego: sem ela, apagar o disco pode levar as cópias junto.

## Restaurar

```bash
gcloud compute snapshots list --filter="sourceDisk~banco-dados" --sort-by=~creationTimestamp

gcloud compute disks create banco-restaurado \
  --zone=southamerica-east1-b \
  --source-snapshot=banco-dados-20261226 \
  --type=hyperdisk-balanced
```

O disco restaurado pode nascer em **outra zona ou região**. É assim que se muda uma VM de lugar.

## O estado do banco no momento da foto

Um snapshot com a máquina ligada equivale a **puxar da tomada**. Bancos bons se recuperam disso, mas não é o ideal. Opções melhores:

1. Parar a escrita por um segundo, com `fsfreeze`, tirar a foto e soltar.
2. Usar a cópia do próprio banco, como `pg_dump`, e guardar no Cloud Storage.
3. Usar [Cloud SQL](/conceitos/cloud-sql), que já faz isso direito.

> [!sim] Marque um simulado no calendário
>
> A cada três meses, restaure em um projeto de teste e confira os dados. Anote **quanto tempo levou**: esse número é a sua resposta quando perguntarem "em quanto tempo a gente volta?".

> [!dominio]
>
> Apagar um snapshot do meio da corrente não estraga os outros: o que ele tinha de único é passado ao seguinte. Por isso o custo às vezes quase não muda depois de uma faxina.
