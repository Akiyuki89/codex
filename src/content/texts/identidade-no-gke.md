> [!definicao]
>
> A **Workload Identity Federation for GKE** faz o IAM reconhecer a **ServiceAccount** do Kubernetes. Cada aplicação ganha permissões próprias no Google Cloud, sem arquivo de chave.

> [!analogia] O crachá do funcionário e a chave do andar
>
> Sem isso, quem está no andar usa a **chave do andar**: o estagiário abre o cofre porque o diretor também trabalha ali. Com isso, cada pessoa tem **o seu crachá**, e a porta decide por ele.

```animacao
cracha-ou-chave-do-andar
```

## Dois passos

**1. A aplicação usa uma ServiceAccount só dela:**

```yaml api.yaml
apiVersion: v1
kind: ServiceAccount
metadata:
  name: api
  namespace: loja
---
apiVersion: apps/v1
kind: Deployment
metadata:
  name: api
  namespace: loja
spec:
  replicas: 3
  selector:
    matchLabels: { app: api }
  template:
    metadata:
      labels: { app: api }
    spec:
      serviceAccountName: api
      containers:
        - name: api
          image: southamerica-east1-docker.pkg.dev/loja-prod/imagens/api:1.4.2
          ports:
            - containerPort: 8080
          resources:
            requests: { cpu: 500m, memory: 512Mi }
```

**2. O IAM dá o papel a ela, pelo nome completo:**

```hcl papel.tf
data "google_project" "atual" {}

locals {
  numero  = data.google_project.atual.number
  projeto = data.google_project.atual.project_id

  # projeto + namespace + conta = uma identidade
  api_no_gke = join("", [
    "principal://iam.googleapis.com/projects/${local.numero}",
    "/locations/global/workloadIdentityPools/${local.projeto}.svc.id.goog",
    "/subject/ns/loja/sa/api",
  ])
}

resource "google_storage_bucket_iam_member" "api_le_notas" {
  bucket = google_storage_bucket.notas.name
  role   = "roles/storage.objectViewer"
  member = local.api_no_gke
}
```

O código não muda nada. As bibliotecas do Google pedem um token ao servidor de metadados, e ele responde com a identidade do Pod.

## Ligar

| Modo | O que fazer |
| --- | --- |
| Autopilot | Nada: já vem ligado |
| Standard | `workload_pool` no cluster e `GKE_METADATA` nos nós |

> [!atencao] O mesmo nome em outro cluster é a mesma pessoa
>
> A identidade é formada por **projeto, namespace e conta**. O nome do cluster não entra. Um cluster de teste **no mesmo projeto**, com `ns/loja/sa/api`, tem as permissões da produção. É mais um motivo para separar os ambientes em projetos.

## E os segredos?

Senhas ficam no [Secret Manager](/conceitos/secret-manager-do-gcp), e não em um Secret do Kubernetes escrito no Git. A API lê com a própria identidade, ou o cluster entrega como arquivo, com o complemento do Secret Manager.

> [!nao] Montar a chave JSON da conta de serviço
>
> É a prática de tutoriais antigos. A chave não vence, vai parar no Git, no log, na máquina de alguém. Com a federação, não existe chave para vazar.

> [!dominio]
>
> Alguns produtos ainda pedem uma **conta de serviço do Google**, e não aceitam a identidade direta. Nesse caso, a ServiceAccount do Kubernetes **personifica** a do Google: um papel `roles/iam.workloadIdentityUser` e uma anotação no Kubernetes. Use só quando a documentação do produto exigir.
