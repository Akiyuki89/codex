> [!definicao]
>
> O **Cloud Composer** é o **Apache Airflow** administrado pelo Google. Ele agenda e coordena tarefas de dados que dependem umas das outras. A documentação atual o chama de **Managed Service for Apache Airflow**.

> [!analogia] O maestro
>
> O maestro **não toca** nenhum instrumento. Ele sabe a **ordem**: primeiro as cordas, depois os metais. Se o violino errar, ele manda **repetir** aquele trecho. Se você der ao maestro um tambor para tocar, ninguém mais rege.

```animacao
maestro-dos-dados
```

## Um DAG

```py vendas_diarias.py
from datetime import timedelta

import pendulum
from airflow.providers.google.cloud.operators.bigquery import (
    BigQueryCheckOperator,
    BigQueryInsertJobOperator,
)
from airflow.providers.google.cloud.sensors.gcs import GCSObjectExistenceSensor
from airflow.sdk import DAG

with DAG(
    dag_id="vendas_diarias",
    schedule="0 5 * * *",
    start_date=pendulum.datetime(2026, 12, 1, tz="America/Sao_Paulo"),
    catchup=False,
    max_active_runs=1,
    default_args={"retries": 3, "retry_delay": timedelta(minutes=5)},
) as dag:
    chegou = GCSObjectExistenceSensor(
        task_id="arquivo_chegou",
        bucket="loja-prod-parceiros",
        object="vendas/{{ ds }}.csv",
        deferrable=True,  # espera sem ocupar um lugar
        timeout=3 * 60 * 60,
    )

    carregar = BigQueryInsertJobOperator(
        task_id="carregar",
        configuration={
            "load": {
                "sourceUris": ["gs://loja-prod-parceiros/vendas/{{ ds }}.csv"],
                "sourceFormat": "CSV",
                "skipLeadingRows": 1,
                # só a partição daquele dia, e substituindo
                "destinationTable": {
                    "projectId": "loja-prod",
                    "datasetId": "vendas",
                    "tableId": "parceiros${{ ds_nodash }}",
                },
                "writeDisposition": "WRITE_TRUNCATE",
            }
        },
    )

    conferir = BigQueryCheckOperator(
        task_id="conferir",
        sql="SELECT COUNT(*) > 0 FROM vendas.parceiros WHERE dia = '{{ ds }}'",
        use_legacy_sql=False,
    )

    chegou >> carregar >> conferir
```

O detalhe que salva: a carga **substitui a partição do dia**. Rodar de novo não duplica nada.

## O tamanho certo

| Precisa de | Use |
| --- | --- |
| Uma tarefa por hora | [Cloud Scheduler](/conceitos/cloud-scheduler) com um job |
| Poucos passos, chamando APIs | [Workflows](/conceitos/workflows-do-gcp) |
| Transformações em SQL que dependem uma da outra | [Dataform](/conceitos/datastream-e-dataform) |
| Dezenas de fluxos, muitos sistemas, reprocessar o passado | **Composer** |

> [!atencao] A conta não zera
>
> O ambiente fica ligado o mês inteiro, com ou sem fluxos, e custa centenas de dólares. É ótimo com cinquenta fluxos, e um exagero com dois.

> [!nao] Baixar 10 GB dentro da tarefa
>
> Uma tarefa que carrega a tabela para a memória do Airflow derruba as vizinhas. A tarefa manda o **BigQuery**, o Dataflow ou um job fazer, e só espera.

> [!nao] Código no alto do arquivo
>
> O Airflow lê o arquivo do DAG o tempo todo. Uma consulta ao banco fora das tarefas roda **a cada leitura**, dia e noite. No alto, só definições.

> [!dominio]
>
> `{{ ds }}` é o dia **a que os dados se referem**, e não hoje. Usar a data atual dentro da tarefa parece funcionar, até o dia em que você precisa reprocessar novembro e todas as tarefas gravam em dezembro. A data vem sempre do Airflow.
