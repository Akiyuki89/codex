> [!definicao]
>
> O **Batch** executa trabalhos em lote em **VMs** que ele mesmo cria e apaga. Você diz o que rodar, quantas vezes e em que tipo de máquina.

> [!analogia] A mudança com caminhões alugados
>
> Você tem mil caixas. A empresa **aluga** cinquenta caminhões, distribui, repõe o que quebrou e **devolve** todos no fim. Você não vira dono de frota nenhuma.

```animacao
frota-alugada
```

## Batch ou Cloud Run jobs?

| | Cloud Run jobs | Batch |
| --- | --- | --- |
| Tamanho da tarefa | Até 8 vCPUs e 32 GiB | Qualquer máquina do Compute Engine |
| Spot | Não | **Sim** |
| Máquinas que conversam entre si | Não | Sim, com MPI |
| Discos e sistema | Só o contêiner | Você escolhe |
| Começa em | Segundos | Minutos, porque cria VMs |

## Descrever o trabalho

```json trabalho.json
{
  "taskGroups": [
    {
      "taskCount": "200",
      "parallelism": "50",
      "taskSpec": {
        "runnables": [
          {
            "container": {
              "imageUri": "southamerica-east1-docker.pkg.dev/loja-prod/imagens/video:2.1.0",
              "commands": ["--entrada=/mnt/videos/entrada", "--saida=/mnt/videos/saida"]
            }
          }
        ],
        "computeResource": { "cpuMilli": "4000", "memoryMib": "8192" },
        "maxRetryCount": 3,
        "maxRunDuration": "3600s",
        "volumes": [
          { "gcs": { "remotePath": "loja-prod-videos" }, "mountPath": "/mnt/videos" }
        ]
      }
    }
  ],
  "allocationPolicy": {
    "instances": [
      { "policy": { "machineType": "n4-standard-8", "provisioningModel": "SPOT" } }
    ],
    "serviceAccount": { "email": "loja-lote@loja-prod.iam.gserviceaccount.com" }
  },
  "logsPolicy": { "destination": "CLOUD_LOGGING" }
}
```

```bash
gcloud batch jobs submit videos-20261226 \
  --location=southamerica-east1 --config=trabalho.json

gcloud batch jobs describe videos-20261226 --location=southamerica-east1
```

Cada tarefa lê `BATCH_TASK_INDEX` e `BATCH_TASK_COUNT` para saber qual parte é a dela.

O Terraform do Google não tem um recurso para trabalhos do Batch, e faz sentido: um lote é um **acontecimento**, e não infraestrutura. Quem envia é o Scheduler, um workflow ou o seu programa.

> [!sim] Tarefas de 10 a 30 minutos
>
> Curtas demais, gastam mais tempo preparando do que trabalhando. Longas demais, uma interrupção Spot joga fora horas.

> [!atencao] Interrompida não é falha do seu código
>
> Uma máquina Spot retirada faz a tarefa terminar com o código **50001**. Dá para repetir só nesse caso e deixar os erros de verdade aparecerem.

> [!nao] Baixar os mesmos 20 GB em cada tarefa
>
> Duzentas tarefas baixam 4 TB. Monte o bucket com o Cloud Storage FUSE, leia só a parte necessária, ou deixe os dados fixos dentro da imagem da máquina.

> [!dominio]
>
> A cota é o limite real. Cinquenta máquinas de 8 vCPUs são **400 vCPUs**, e um projeto novo costuma ter bem menos. O trabalho não falha: ele fica em `QUEUED`, sem explicar muito. Confira a [cota](/conceitos/cotas-do-gcp) da região e peça o aumento **antes** do prazo.
