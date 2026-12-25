> [!analogia] A obra
>
> Terreno, estrutura, instalação elétrica e móveis. Cada um tem a sua equipe e o seu ritmo. Ninguém **derruba a parede para trocar o sofá**.

```fluxo
Rede: muda uma vez por ano
Cluster: muda a cada versão
Complementos: mudam todo mês
Aplicações: mudam todo dia, pelo GitOps
```

```hcl main.tf
module "vpc" {
  source  = "terraform-aws-modules/vpc/aws"
  version = "~> 6.0"

  name            = "loja"
  cidr            = "10.0.0.0/16"
  azs             = ["sa-east-1a", "sa-east-1b", "sa-east-1c"]
  private_subnets = ["10.0.0.0/19", "10.0.32.0/19", "10.0.64.0/19"]
  public_subnets  = ["10.0.96.0/24", "10.0.97.0/24", "10.0.98.0/24"]

  enable_nat_gateway = true
  single_nat_gateway = false          # em teste, true economiza

  public_subnet_tags  = { "kubernetes.io/role/elb" = 1 }
  private_subnet_tags = { "kubernetes.io/role/internal-elb" = 1 }
}

module "eks" {
  source  = "terraform-aws-modules/eks/aws"
  version = "~> 21.0"

  name               = "loja"
  kubernetes_version = "1.36"

  vpc_id     = module.vpc.vpc_id
  subnet_ids = module.vpc.private_subnets

  endpoint_public_access                   = true
  endpoint_public_access_cidrs             = ["203.0.113.0/24"]
  enable_cluster_creator_admin_permissions = true

  compute_config = {
    enabled    = true
    node_pools = ["general-purpose", "system"]
  }
}
```

`compute_config` liga o Auto Mode. Sem ele, defina `eks_managed_node_groups`.

> [!nao] Provider `kubernetes` no mesmo `apply` que cria o cluster
>
> Na criação, ele tenta conversar com um cluster que ainda não existe. Na destruição, com um que já foi. Separe os estados.

## Atualizar

Suba **uma** versão no código, aplique, atualize os complementos e as máquinas. Depois, a próxima.

> [!atencao] `terraform destroy` travado na VPC
>
> O balanceador e os discos foram criados **pelo cluster**, e o Terraform não os conhece. Apague antes os Ingresses, os Services `LoadBalancer` e os PVCs.
