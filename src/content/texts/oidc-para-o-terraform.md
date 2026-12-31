> [!definicao]
>
> Com **OIDC**, o GitHub assina um crachá dizendo “este é o repositório tal, no branch tal”. A nuvem confere a assinatura e entrega uma credencial que **vence sozinha**.

> [!analogia] O visitante do prédio
>
> Dar uma cópia da chave ao entregador é prático até ele perder a chave. Melhor: ele mostra o **crachá da transportadora**, a portaria confere e abre **só o portão, só agora**.

```animacao
cracha-da-transportadora-terraform
```

## Chave fixa ou crachá

| | Chave no CI | OIDC |
| --- | --- | --- |
| Dura | Até alguém trocar | Cerca de uma hora |
| Onde fica guardada | No segredo do CI | Em lugar nenhum |
| Se vazar | Estrago grande | Quase inútil |
| Quem pode usar | Quem tiver a chave | Só aquele repositório |

## Preparar a AWS

Uma vez só, em um projeto de fundação:

```hcl main.tf
terraform {
  required_providers {
    aws = {
      source  = "hashicorp/aws"
      version = "~> 6.0"
    }
  }
}

resource "aws_iam_openid_connect_provider" "github" {
  url            = "https://token.actions.githubusercontent.com"
  client_id_list = ["sts.amazonaws.com"]
}

data "aws_iam_policy_document" "confianca" {
  statement {
    actions = ["sts:AssumeRoleWithWebIdentity"]

    principals {
      type        = "Federated"
      identifiers = [aws_iam_openid_connect_provider.github.arn]
    }

    condition {
      test     = "StringEquals"
      variable = "token.actions.githubusercontent.com:aud"
      values   = ["sts.amazonaws.com"]
    }

    condition {
      test     = "StringEquals"
      variable = "token.actions.githubusercontent.com:sub"
      values   = ["repo:ipe@1234567/infra@89012345:environment:producao"]
    }
  }
}

resource "aws_iam_role" "terraform" {
  name                 = "terraform-producao"
  assume_role_policy   = data.aws_iam_policy_document.confianca.json
  max_session_duration = 3600
}

output "papel" {
  value = aws_iam_role.terraform.arn
}
```

```text terraform apply
aws_iam_openid_connect_provider.github: Creation complete after 0s
data.aws_iam_policy_document.confianca: Read complete after 0s
aws_iam_role.terraform: Creation complete after 0s
Apply complete! Resources: 2 added, 0 changed, 0 destroyed.
papel = "arn:aws:iam::123456789012:role/terraform-producao"
```

## A linha mais importante

```text o campo sub
repo:ipe@1234567/infra@89012345:environment:producao
```

Ela diz **quem** pode entrar. Veja o que cada forma libera:

| `sub` | Libera |
| --- | --- |
| `…:environment:producao` | Só jobs daquele ambiente, com aprovação |
| `…:ref:refs/heads/main` | Só o branch `main` |
| `…:pull_request` | Pull requests. Use com um papel só de leitura |
| `repo:ipe@1234567/*` | Qualquer repositório da organização |
| Sem a condição | **Qualquer repositório do GitHub no mundo** |

O último é um erro real e perigoso: só o `aud` não diz de quem é o crachá.

## Os números depois do @

Nos repositórios criados a partir de 15 de julho de 2026, o `sub` traz o **número** da organização e o do repositório. O nome pode ser trocado ou reaproveitado por outra pessoa; o número, nunca.

| Repositório | Formato |
| --- | --- |
| Criado antes, sem aderir | `repo:ipe/infra:environment:producao` |
| Criado depois, renomeado ou que aderiu | `repo:ipe@1234567/infra@89012345:environment:producao` |

Para achar os seus números:

```bash
gh api repos/ipe/infra --jq '"\(.owner.id) \(.id)"'
```

Quase todo tutorial ainda mostra o formato antigo. Se a AWS responde `Not authorized to perform sts:AssumeRoleWithWebIdentity`, confira isto primeiro.

## No GitHub Actions

```yaml .github/workflows/aplicar.yml (trecho)
permissions:
  id-token: write
  contents: read

jobs:
  aplicar:
    runs-on: ubuntu-latest
    environment: producao
    steps:
      - uses: actions/checkout@v7
      - uses: aws-actions/configure-aws-credentials@v6
        with:
          role-to-assume: arn:aws:iam::123456789012:role/terraform-producao
          aws-region: sa-east-1
```

`id-token: write` é a permissão de **pedir o crachá**. Sem ela, o passo da AWS falha.

Google Cloud e Azure têm o mesmo mecanismo, com outros nomes: *Workload Identity Federation* e credencial federada.

> [!sim] Dois papéis
>
> Um que só lê, para o plano em pull requests. Outro que escreve, só para o ambiente `producao`.

> [!nao] `StringLike` com asterisco para “funcionar logo”
>
> Funciona, inclusive para quem você não queria. Comece exato e abra só o necessário.

> [!atencao] O que testei
>
> Criei o provedor e o papel em um emulador da AWS. A troca do crachá de verdade, entre GitHub e AWS, só acontece com contas reais.
