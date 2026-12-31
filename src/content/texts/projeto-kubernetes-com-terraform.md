> [!definicao]
>
> O projeto cria um cluster e prepara a **plataforma** dentro dele: um espaço (*namespace*) para cada time, com limite de recursos e permissões. As aplicações vêm depois, por outra ferramenta.

> [!analogia] O loteamento
>
> Primeiro se abre a **rua**, com água e luz. Depois se marcam os **lotes**, cada um com a sua cerca e o seu relógio de água. As casas, cada dono constrói a sua.

```animacao
loteamento-com-cerca-terraform
```

## Dois projetos

```arvore
plataforma/
  1-cluster/
    main.tf  # EKS, GKE ou AKS
  2-base/
    main.tf  # o que vai dentro
```

Por que separar? O segundo precisa **conectar** no cluster. Se os dois estivessem juntos, no primeiro plano o cluster ainda não existiria, e o provider não teria com quem falar.

O primeiro projeto é o do [EKS](/conceitos/eks-com-terraform), do [GKE](/conceitos/gke-com-terraform) ou do [AKS](/conceitos/aks-com-terraform).

## A base

```hcl 2-base/main.tf
terraform {
  required_providers {
    kubernetes = {
      source  = "hashicorp/kubernetes"
      version = "~> 3.0"
    }
  }
}

provider "kubernetes" {
  config_path    = "~/.kube/config"
  config_context = "loja"
}

variable "times" {
  type = map(object({
    cpu     = string
    memoria = string
    grupo   = string
  }))
  default = {
    pagamentos = { cpu = "4", memoria = "8Gi", grupo = "time-pagamentos" }
    catalogo   = { cpu = "2", memoria = "4Gi", grupo = "time-catalogo" }
  }
}

resource "kubernetes_namespace_v1" "time" {
  for_each = var.times

  metadata {
    name = each.key
    labels = {
      time                                 = each.key
      "pod-security.kubernetes.io/enforce" = "restricted"
    }
  }
}

resource "kubernetes_resource_quota_v1" "time" {
  for_each = var.times

  metadata {
    name      = "limite"
    namespace = kubernetes_namespace_v1.time[each.key].metadata[0].name
  }
  spec {
    hard = {
      "requests.cpu"    = each.value.cpu
      "requests.memory" = each.value.memoria
      pods              = "50"
    }
  }
}

resource "kubernetes_limit_range_v1" "time" {
  for_each = var.times

  metadata {
    name      = "padrao"
    namespace = kubernetes_namespace_v1.time[each.key].metadata[0].name
  }
  spec {
    limit {
      type            = "Container"
      default_request = { cpu = "100m", memory = "128Mi" }
      default         = { memory = "256Mi" }
    }
  }
}

resource "kubernetes_role_binding_v1" "time" {
  for_each = var.times

  metadata {
    name      = "editar"
    namespace = kubernetes_namespace_v1.time[each.key].metadata[0].name
  }
  role_ref {
    api_group = "rbac.authorization.k8s.io"
    kind      = "ClusterRole"
    name      = "edit"
  }
  subject {
    api_group = "rbac.authorization.k8s.io"
    kind      = "Group"
    name      = each.value.grupo
  }
}

resource "kubernetes_network_policy_v1" "so_do_proprio_time" {
  for_each = var.times

  metadata {
    name      = "so-do-proprio-time"
    namespace = kubernetes_namespace_v1.time[each.key].metadata[0].name
  }
  spec {
    pod_selector {}
    policy_types = ["Ingress"]
    ingress {
      from {
        pod_selector {}
      }
    }
  }
}
```

```text terraform validate
Success! The configuration is valid.
```

## O que cada time ganha

| Recurso | Papel |
| --- | --- |
| Namespace | O lote |
| `ResourceQuota` | O relógio de água: até tanto de CPU e memória |
| `LimitRange` | Um valor padrão para quem não pediu nada |
| `RoleBinding` | A chave do portão, só para aquele time |
| `NetworkPolicy` | A cerca: ninguém de outro time entra |

Um time novo é **uma linha** no mapa. Nasce com tudo, e ninguém esquece a cerca.

## Experimentar sem gastar

O kind cria um cluster dentro do Docker, na sua máquina:

```bash
kind create cluster --name loja
kubectl config rename-context kind-loja loja
cd 2-base && terraform init && terraform apply
kubectl get quota -A
kind delete cluster --name loja
```

É de graça, e a base se comporta quase igual. O kind mais recente respeita as `NetworkPolicy`; alguns clusters gerenciados só respeitam se você ligar.

## Onde parar

```ramos
Quem deve cuidar disto?
Namespace, limites, permissões -> Terraform, na base
Ingress, certificados, métricas -> Terraform com Helm, ou Argo CD
A sua aplicação -> Argo CD, Flux ou Helm no CI
```

> [!sim] O nome do contexto no provider
>
> Com `config_context`, você não aplica no cluster errado só porque o `kubectl` estava apontando para outro.

> [!nao] `config_path` em um robô
>
> Lá não há arquivo. Use `host`, o certificado e o bloco `exec`, que pede um token na hora.

> [!atencao] Os nomes com _v1
>
> O provider tem `kubernetes_namespace` e `kubernetes_namespace_v1`. Os sem número são antigos. Este código foi só validado: não apliquei em um cluster.
