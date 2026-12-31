> [!definicao]
>
> **Menor privilégio** é dar ao robô só o que ele usa. Se alguém tomar o controle do CI, o estrago vai até onde vão as permissões dele.

> [!analogia] A chave do faxineiro
>
> Ele precisa entrar em todas as salas, mas **não no cofre**. E a chave dele não deve servir para **fazer cópias** de chaves. Senão, em um dia, ele tem todas.

```animacao
chave-sem-copia-terraform
```

## Por que é difícil

O Terraform cria redes, bancos e permissões. Para isso, muita gente entrega `AdministratorAccess` ao robô. Funciona, e transforma o CI no alvo mais valioso da empresa.

## Passo 1: separar ler de escrever

| Papel | Quem usa | Pode |
| --- | --- | --- |
| `terraform-plano` | Pull requests | Ler a nuvem, ler o estado |
| `terraform-aplica` | `main`, depois da aprovação | Escrever |

Na AWS, a política pronta `ReadOnlyAccess` serve de ponto de partida para o plano. Ela também lê conteúdo de buckets: em conta com dados sensíveis, prefira `ViewOnlyAccess` e acrescente o que faltar.

## Passo 2: um papel por camada

O papel da aplicação não mexe na rede. A [divisão em camadas](/conceitos/dividir-o-state-em-camadas) já faz metade do trabalho.

```hcl main.tf
terraform {
  required_providers {
    aws = {
      source  = "hashicorp/aws"
      version = "~> 6.0"
    }
  }
}

data "aws_iam_policy_document" "aplicacao" {
  statement {
    sid       = "Servicos"
    actions   = ["ecs:*", "logs:*", "elasticloadbalancing:*"]
    resources = ["*"]
    condition {
      test     = "StringEquals"
      variable = "aws:RequestedRegion"
      values   = ["sa-east-1"]
    }
  }

  statement {
    sid       = "PapeisSoComPrefixo"
    actions   = ["iam:GetRole", "iam:CreateRole", "iam:PassRole"]
    resources = ["arn:aws:iam::*:role/loja-*"]
  }

  statement {
    sid       = "NuncaApagarBanco"
    effect    = "Deny"
    actions   = ["rds:DeleteDBInstance", "rds:DeleteDBCluster"]
    resources = ["*"]
  }
}

output "politica" {
  value = data.aws_iam_policy_document.aplicacao.json
}
```

Repare em três limites: a **região**, o **prefixo do nome** e uma **proibição** explícita. Na AWS, um `Deny` vence qualquer permissão. A saída é o JSON que a AWS entende:

```json
{
  "Sid": "NuncaApagarBanco",
  "Effect": "Deny",
  "Action": [
    "rds:DeleteDBInstance",
    "rds:DeleteDBCluster"
  ],
  "Resource": "*"
}
```

## Passo 3: não deixar fazer cópias da chave

Quem pode criar papéis pode criar um **administrador** e assumi-lo. O freio se chama *permissions boundary*: um teto que todo papel criado pelo robô precisa ter.

```hcl exemplo
statement {
  sid       = "SoCriaPapelComTeto"
  actions   = ["iam:CreateRole"]
  resources = ["arn:aws:iam::*:role/loja-*"]
  condition {
    test     = "StringEquals"
    variable = "iam:PermissionsBoundary"
    values   = ["arn:aws:iam::123456789012:policy/teto-das-aplicacoes"]
  }
}
```

Nesse caso, tire `iam:CreateRole` do bloco anterior. Se ele continuar lá sem a condição, o teto não vale nada.

## Descobrir o que é preciso

**Do largo para o justo**

```fluxo
Rode com permissão ampla em uma conta de teste
Colete no CloudTrail o que foi chamado
O IAM Access Analyzer gera uma política a partir disso
Aplique e ajuste o que faltar
```

> [!nao] Começar da política perfeita
>
> Cada `apply` falha em uma permissão diferente, e no fim do dia alguém desiste e põe `*`. Vá apertando aos poucos.

> [!atencao] Leitura também é acesso
>
> O papel do plano lê o **estado**, que contém segredos. Um pull request de um desconhecido não deve recebê-lo.
