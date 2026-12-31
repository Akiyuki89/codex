> [!definicao]
>
> O **EKS** é o Kubernetes gerenciado da AWS. O Terraform cria o **cluster**: a rede, o painel de controle, os servidores e quem pode entrar.

> [!analogia] O shopping center
>
> O Terraform constrói o **prédio**: paredes, luz, elevador, catraca. As **lojas** entram depois, trocam a vitrine toda semana e não pedem obra. Se cada vitrine nova exigisse o engenheiro, ninguém venderia nada.

```animacao
shopping-e-as-vitrines-terraform
```

## Antes: você precisa de Kubernetes?

```ramos
Quantos serviços e quem cuida?
Um ou dois contêineres -> ECS com Fargate
Muitos serviços e um time de plataforma -> EKS
A empresa já usa Kubernetes em outro lugar -> EKS
```

O painel de controle custa cerca de 10 centavos de dólar por hora, uns 73 por mês, **vazio**. Versões antigas do Kubernetes, em suporte estendido, custam seis vezes isso.

## O cluster

```hcl main.tf
terraform {
  required_providers {
    aws = {
      source  = "hashicorp/aws"
      version = "~> 6.0"
    }
  }
}

variable "sub_redes" {
  type        = list(string)
  description = "Sub-redes privadas, em pelo menos duas zonas."
}

data "aws_iam_policy_document" "cluster" {
  statement {
    actions = ["sts:AssumeRole", "sts:TagSession"]
    principals {
      type        = "Service"
      identifiers = ["eks.amazonaws.com"]
    }
  }
}

resource "aws_iam_role" "cluster" {
  name               = "loja-eks-cluster"
  assume_role_policy = data.aws_iam_policy_document.cluster.json
}

resource "aws_iam_role_policy_attachment" "cluster" {
  for_each = toset([
    "AmazonEKSClusterPolicy",
    "AmazonEKSComputePolicy",
    "AmazonEKSBlockStoragePolicy",
    "AmazonEKSLoadBalancingPolicy",
    "AmazonEKSNetworkingPolicy",
  ])

  role       = aws_iam_role.cluster.name
  policy_arn = "arn:aws:iam::aws:policy/${each.key}"
}

data "aws_iam_policy_document" "servidores" {
  statement {
    actions = ["sts:AssumeRole"]
    principals {
      type        = "Service"
      identifiers = ["ec2.amazonaws.com"]
    }
  }
}

resource "aws_iam_role" "servidores" {
  name               = "loja-eks-servidores"
  assume_role_policy = data.aws_iam_policy_document.servidores.json
}

resource "aws_iam_role_policy_attachment" "servidores" {
  for_each = toset([
    "AmazonEKSWorkerNodeMinimalPolicy",
    "AmazonEC2ContainerRegistryPullOnly",
  ])

  role       = aws_iam_role.servidores.name
  policy_arn = "arn:aws:iam::aws:policy/${each.key}"
}

resource "aws_eks_cluster" "loja" {
  name                          = "loja"
  role_arn                      = aws_iam_role.cluster.arn
  bootstrap_self_managed_addons = false

  access_config {
    authentication_mode = "API"
  }

  vpc_config {
    subnet_ids              = var.sub_redes
    endpoint_private_access = true
    endpoint_public_access  = true
    public_access_cidrs     = ["203.0.113.10/32"]
  }

  compute_config {
    enabled       = true
    node_pools    = ["general-purpose", "system"]
    node_role_arn = aws_iam_role.servidores.arn
  }

  kubernetes_network_config {
    elastic_load_balancing {
      enabled = true
    }
  }

  storage_config {
    block_storage {
      enabled = true
    }
  }

  depends_on = [aws_iam_role_policy_attachment.cluster]
}
```

```text terraform validate
Success! The configuration is valid.
```

Isto é o **Auto Mode**: os três blocos (`compute_config`, balanceamento e discos) são ligados juntos, e a AWS escolhe, cria e atualiza os servidores conforme a carga. Há uma taxa a mais sobre o preço de cada servidor.

## Quem pode entrar

```hcl exemplo
resource "aws_eks_access_entry" "plataforma" {
  cluster_name  = aws_eks_cluster.loja.name
  principal_arn = "arn:aws:iam::123456789012:role/plataforma"
}

resource "aws_eks_access_policy_association" "plataforma" {
  cluster_name  = aws_eks_cluster.loja.name
  principal_arn = "arn:aws:iam::123456789012:role/plataforma"
  policy_arn    = "arn:aws:eks::aws:cluster-access-policy/AmazonEKSClusterAdminPolicy"

  access_scope {
    type = "cluster"
  }
}
```

Tutoriais antigos editam um `ConfigMap` chamado `aws-auth`. As *access entries* o substituem.

## Onde o Terraform para

| Camada | Ferramenta |
| --- | --- |
| Rede, cluster, permissões | **Terraform** |
| Complementos da plataforma | Terraform ou Argo CD |
| Seus serviços | **Argo CD**, Flux ou Helm no CI |

O provider `kubernetes` consegue criar Deployments. Mas aí cada mudança de imagem passa pelo estado e pela [trava](/conceitos/trava-do-state), e um cluster que não responde impede até o plano da **rede**.

Se for usar, ponha em **outro projeto**. Criar o cluster e configurar o provider `kubernetes` com ele no mesmo `apply` é fonte conhecida de erro.

> [!sim] Atualize uma versão por vez
>
> O EKS não pula versões. São cerca de três por ano: reserve o tempo.

> [!nao] `public_access_cidrs = ["0.0.0.0/0"]`
>
> É o padrão. O painel do cluster fica visível para o mundo. Limite aos seus endereços.

> [!atencao] Só validado
>
> Conferi que o código é aceito pelo provider, sem criar o cluster. Em uma conta real, ele leva perto de dez minutos.
