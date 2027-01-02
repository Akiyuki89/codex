> [!definicao]
>
> Aqui o cluster nasce de um arquivo. Três perguntas são respondidas nele, às claras: **onde** ele fica, **quem** entra e **o que** cada serviço pode fazer na AWS.

> [!analogia] O contrato do prédio
>
> Antes da inauguração, o contrato lista quem tem chave de cada andar, quem abre o quadro de luz e a que horas o portão fecha. Se alguém pergunta "por que o fulano entra aqui?", a resposta está **escrita**, com data. Não depende da memória do porteiro.

```animacao
contrato-do-predio-aws
```

## O cluster

```hcl main.tf
resource "aws_eks_cluster" "quitanda" {
  name                          = "quitanda"
  version                       = "1.37"
  role_arn                      = aws_iam_role.cluster.arn
  bootstrap_self_managed_addons = false
  deletion_protection           = true
  enabled_cluster_log_types     = ["audit", "authenticator"]

  access_config {
    authentication_mode                         = "API"
    bootstrap_cluster_creator_admin_permissions = false # quem entra está escrito aqui embaixo
  }

  # Auto Mode: a AWS cria, atualiza e troca as máquinas
  compute_config {
    enabled       = true
    node_pools    = ["general-purpose", "system"]
    node_role_arn = aws_iam_role.no.arn
  }
  kubernetes_network_config {
    elastic_load_balancing { enabled = true }
  }
  storage_config {
    block_storage { enabled = true }
  }

  vpc_config {
    subnet_ids              = var.sub_redes_privadas
    endpoint_private_access = true
    endpoint_public_access  = false # só por dentro da rede
  }
  encryption_config {
    resources = ["secrets"]
    provider { key_arn = aws_kms_key.segredos.arn }
  }
  upgrade_policy { support_type = "STANDARD" }
  zonal_shift_config { enabled = true }

  depends_on = [aws_iam_role_policy_attachment.cluster]
}
```

De cima para baixo:

- `bootstrap_cluster_creator_admin_permissions = false`: por padrão, quem cria ganha poder total, e isso não aparece em lista nenhuma. Aqui, todo acesso está escrito;
- `compute_config`, `elastic_load_balancing` e `block_storage` ligam o **Auto Mode**. Os três andam juntos: ligar só um dá erro;
- `endpoint_public_access = false`: a porta de comando do cluster não responde pela internet;
- `support_type = "STANDARD"`: no fim do prazo, a AWS atualiza, e você não entra no suporte estendido, que custa seis vezes mais, sem perceber;
- `zonal_shift_config`: se uma zona adoece, dá para tirar o tráfego dela com um comando.

## E como eu falo com um cluster privado?

O `kubectl` precisa estar **dentro** da rede. Os caminhos comuns:

```ramos
Quem precisa falar com o cluster?
Pessoa, de vez em quando -> uma máquina pequena, sem porta aberta, acessada pelo Session Manager
Time inteiro, todo dia -> VPN de cliente
Publicação de versões -> ninguém precisa: o Argo CD puxa do Git, de dentro
```

Se a rotina pede `kubectl` o dia inteiro, o problema é outro: falta painel, ou falta automação.

## Quem entra

```hcl main.tf
# quem entra, e até onde
resource "aws_eks_access_entry" "pessoas" {
  for_each      = merge(var.times, { plataforma = var.papel_da_plataforma })
  cluster_name  = aws_eks_cluster.quitanda.name
  principal_arn = each.value
}

resource "aws_eks_access_policy_association" "pessoas" {
  for_each      = aws_eks_access_entry.pessoas
  cluster_name  = aws_eks_cluster.quitanda.name
  principal_arn = each.value.principal_arn
  policy_arn    = "arn:aws:eks::aws:cluster-access-policy/${each.key == "plataforma" ? "AmazonEKSClusterAdminPolicy" : "AmazonEKSViewPolicy"}"
  access_scope {
    type       = each.key == "plataforma" ? "cluster" : "namespace"
    namespaces = each.key == "plataforma" ? null : [for s, d in local.servicos : s if d.time == each.key]
  }
}
```

São duas peças. A **entrada** (*access entry*) diz que aquele papel da AWS existe para o cluster. A **política** diz o que ele faz, e **onde**. Os times recebem só leitura, e só nos próprios espaços:

| Quem | O que faz | Onde |
|---|---|---|
| Plataforma | tudo | cluster inteiro |
| Vendas | ver pods, registros e eventos | `pedidos` |
| Galpão | o mesmo | `estoque` |

Por que os times não escrevem? Porque a escrita passa pelo Git. Quem muda à mão cria uma diferença que ninguém sabe explicar na semana seguinte.

## Cada serviço com o próprio papel

```hcl a lista de serviços
  servicos = {
    pedidos = { time = "vendas", acoes = ["dynamodb:GetItem", "dynamodb:PutItem", "dynamodb:Query"], recurso = "arn:aws:dynamodb:sa-east-1:${data.aws_caller_identity.eu.account_id}:table/pedidos" }
    estoque = { time = "galpao", acoes = ["sqs:ReceiveMessage", "sqs:DeleteMessage", "sqs:GetQueueAttributes"], recurso = "arn:aws:sqs:sa-east-1:${data.aws_caller_identity.eu.account_id}:estoque" }
  }
```

```hcl o papel e a ligação com o pod
# cada serviço tem o próprio papel: o pod recebe a credencial sozinho
resource "aws_iam_role" "servico" {
  for_each           = local.servicos
  name               = "quitanda-${each.key}"
  assume_role_policy = jsonencode({ Version = "2012-10-17", Statement = [{ Effect = "Allow", Action = ["sts:AssumeRole", "sts:TagSession"], Principal = { Service = "pods.eks.amazonaws.com" } }] })
}

resource "aws_iam_role_policy" "servico" {
  for_each = local.servicos
  role     = aws_iam_role.servico[each.key].id
  policy   = jsonencode({ Version = "2012-10-17", Statement = [{ Effect = "Allow", Action = each.value.acoes, Resource = each.value.recurso }] })
}

resource "aws_eks_pod_identity_association" "servico" {
  for_each        = local.servicos
  cluster_name    = aws_eks_cluster.quitanda.name
  namespace       = each.key
  service_account = each.key
  role_arn        = aws_iam_role.servico[each.key].arn
}
```

O **Pod Identity** entrega ao pod uma credencial que dura horas e se renova sozinha. Não há chave em variável de ambiente, e nada para vazar no Git. No código, o SDK da AWS encontra a credencial sem configuração.

Serviço novo? Uma linha em `servicos`, e nascem o papel, a ligação e o repositório de imagens.

## As sub-redes

Cada pod recebe um endereço **da sua VPC**. Com 12 serviços e dezenas de cópias, uma sub-rede `/24`, de 251 endereços úteis, acaba no primeiro pico. Reserve ao menos `/20` por zona.

O sintoma de falta é curioso: pods presos em `ContainerCreating`, com uma mensagem de falha ao dar endereço, enquanto o processador das máquinas está folgado.

## Aplicar

```bash
terraform plan -out=mudanca.tfplan   # leia: 25 recursos
terraform apply mudanca.tfplan       # uns dez a quinze minutos
aws eks update-kubeconfig --name quitanda --region sa-east-1
```

Depois disso, `kubectl get nodes` não mostra nada, e está certo: no Auto Mode, a máquina nasce quando surge um pod que precisa dela.

## O que não vai neste Terraform

Os serviços. É tentador criar Deployments com o Terraform também, e aí um erro na rede impede publicar uma correção no site. Separe: **Terraform** para o que muda uma vez por mês, **Git com Argo CD** para o que muda dez vezes por dia.

## O que foi testado

`terraform validate` e `plan` com 25 recursos, sobre um emulador. Tempos de criação e comportamento das máquinas vêm da documentação.

A seguir, [publicar os serviços](/conceitos/servicos-no-eks-publicar-os-servicos-com-gitops).

> [!atencao] Ligue a proteção contra apagar
>
> `deletion_protection = true` recusa um `terraform destroy` na pasta errada. Parece exagero até o dia em que alguém está com o terminal de produção aberto achando que é o de teste.
