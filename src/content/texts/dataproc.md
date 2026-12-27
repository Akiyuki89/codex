> [!definicao]
>
> O **Dataproc** roda **Apache Spark**, Hadoop e companhia no Google Cloud. Em 2026, o nome na documentação passou a ser **Managed Service for Apache Spark**. O comando continua `gcloud dataproc`.

> [!analogia] A equipe de mudança
>
> Você já tem o **método** e as caixas numeradas, que são o seu código Spark. Só faltam os braços. A equipe chega, faz a mudança em uma hora e **vai embora**. Ninguém contrata carregadores para ficarem sentados na sala o ano todo.

```animacao
equipe-de-mudanca
```

## Sem cluster nenhum

```py resumo.py
from pyspark.sql import SparkSession, functions as F

spark = SparkSession.builder.appName("resumo").getOrCreate()

acessos = spark.read.json("gs://loja-prod-acessos/2026/12/*.json.gz")

(
    acessos.where(F.col("status") >= 500)
    .groupBy("rota", F.to_date("quando").alias("dia"))
    .agg(F.count("*").alias("erros"))
    .write.format("bigquery")
    .option("writeMethod", "direct")
    .mode("append")
    .save("loja-prod.analise.erros_por_rota")
)
```

```bash
gcloud dataproc batches submit pyspark gs://loja-prod-programas/resumo.py \
  --region=southamerica-east1 \
  --subnet=loja-app \
  --service-account=spark@loja-prod.iam.gserviceaccount.com \
  --ttl=2h
```

O `--ttl` é o fio de segurança: passou de duas horas, para.

## Com cluster, para quem precisa

```hcl cluster.tf
resource "google_dataproc_cluster" "noite" {
  name   = "loja-noite"
  region = "southamerica-east1"

  cluster_config {
    gce_cluster_config {
      subnetwork       = google_compute_subnetwork.app.id
      internal_ip_only = true
      service_account  = "spark@loja-prod.iam.gserviceaccount.com"
    }
    master_config {
      num_instances = 1
      machine_type  = "n2-standard-4"
    }
    worker_config {
      num_instances = 2
      machine_type  = "n2-standard-4"
    }
    # os baratos, que podem sumir no meio
    preemptible_worker_config {
      num_instances  = 6
      preemptibility = "SPOT"
    }
    lifecycle_config {
      idle_delete_ttl = "1800s" # meia hora parado, apaga
    }
  }
}
```

## Qual ferramenta

| Situação | Use |
| --- | --- |
| Já existe código Spark | **Dataproc** |
| Os dados estão no BigQuery e cabem em SQL | **BigQuery** |
| Eventos contínuos, com janelas | [Dataflow](/conceitos/dataflow) |
| Uma tarefa comum em contêiner | [Cloud Run jobs](/conceitos/cloud-run-jobs) |

> [!nao] Guardar dados no disco do cluster
>
> O HDFS existe e funciona. Mas prende você ao cluster: apagá-lo passa a ser apagar os dados. Leia e grave em `gs://`, e o cluster vira descartável.

> [!atencao] Uma tarefa lenta segura as outras 999
>
> É a **chave torta**: 40% das linhas são do mesmo cliente, e uma máquina só fica com todas. Olhe na tela do Spark se uma tarefa demora muito mais que as irmãs. Não adianta pôr mais máquinas.

> [!dominio]
>
> Migrando um Hadoop antigo? Copie os dados para o Cloud Storage **primeiro** e rode as tarefas como estão, trocando `hdfs://` por `gs://`. Só depois, uma a uma, veja quais viram SQL. Tentar reescrever tudo junto é como se perde o ano.
