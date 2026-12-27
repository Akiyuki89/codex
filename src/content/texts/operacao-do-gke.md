> [!definicao]
>
> Operar um cluster é responder rápido a quatro perguntas: **o que está acontecendo?**, **dá para voltar?**, **quem está gastando?** e **quem mudou isso?**

> [!analogia] O condomínio
>
> As câmeras gravam (observabilidade). Há cópia das plantas e das chaves (backup). O boleto vem **por apartamento** (custos). E obra só acontece com o projeto aprovado e arquivado (GitOps).

```animacao
espelho-do-git
```

## Um cluster pronto para operar

```hcl operacao.tf
resource "google_container_cluster" "operado" {
  name             = "loja-operado"
  location         = "southamerica-east1"
  enable_autopilot = true

  # a fatura passa a separar por namespace e por rótulo
  cost_management_config {
    enabled = true
  }

  # o agente que faz as cópias
  addons_config {
    gke_backup_agent_config {
      enabled = true
    }
  }

  # só roda imagem aprovada
  binary_authorization {
    evaluation_mode = "PROJECT_SINGLETON_POLICY_ENFORCE"
  }
}

resource "google_gke_backup_backup_plan" "diario" {
  name     = "loja-diario"
  location = "us-east1" # as cópias moram em outra região
  cluster  = google_container_cluster.operado.id

  backup_config {
    include_volume_data = true
    include_secrets     = true
    selected_namespaces {
      namespaces = ["loja"]
    }
  }

  backup_schedule {
    cron_schedule = "0 5 * * *"
  }

  retention_policy {
    backup_retain_days = 30
  }
}
```

> [!atencao] O que o backup não leva
>
> Ele guarda os manifestos e o conteúdo dos discos. As **imagens** continuam no Artifact Registry: se a política de limpeza apagar a versão antiga, a restauração sobe Pods que não acham a imagem.

## O que está acontecendo

Um cluster novo já manda os logs de sistema e dos contêineres ao [Cloud Logging](/conceitos/cloud-logging), e as métricas ao [Cloud Monitoring](/conceitos/cloud-monitoring). As métricas da sua aplicação, no formato do Prometheus, entram pelo **Managed Service for Prometheus**, que já vem ligado:

```yaml coleta.yaml
apiVersion: monitoring.googleapis.com/v1
kind: PodMonitoring
metadata:
  name: api
  namespace: loja
spec:
  selector:
    matchLabels:
      app: api
  endpoints:
    - port: metrics
      interval: 30s
```

## Quem está gastando

Com `cost_management_config` ligado e a [exportação da fatura](/conceitos/custos-no-gcp) para o BigQuery, cada linha ganha o namespace e os rótulos dos Pods. Aí a conversa muda de "o cluster é caro" para "o relatório noturno custa US$ 300".

## Quem mudou isso

Com **GitOps**, o cluster copia o que está no Git, e desfaz o que for mudado à mão. No GKE, as opções são o **Config Sync**, do Google, e o [Argo CD ou o Flux](/conceitos/argo-cd-e-flux).

> [!nao] kubectl edit em produção
>
> Conserta agora e quebra no próximo deploy, quando o Git devolve o valor antigo. Se foi preciso mexer à mão às 3h, o primeiro trabalho da manhã é levar a mudança ao Git.

> [!dominio]
>
> Simule o pior: apague o namespace em um cluster de teste e restaure do backup, com o relógio ligado. Você vai descobrir o que ninguém lembrou: o IP que era fixo, o papel do IAM dado à mão, o registro de DNS. **Isso** é o que falta no Terraform.
