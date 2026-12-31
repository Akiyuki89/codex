> [!definicao]
>
> No **IAM**, um **papel** (*role*) responde a duas perguntas: **quem** pode usá-lo e **o que** ele permite. Cada resposta é uma política.

> [!analogia] O colete de árbitro
>
> O colete dá poder: apitar, expulsar. Mas há uma lista de **quem pode vesti-lo**. O colete no cabide não apita nada. E quem o tira volta a ser torcedor.

```animacao
colete-de-arbitro-terraform
```

## O código

Uma função que lê notas de um bucket:

```hcl main.tf
terraform {
  required_providers {
    aws = {
      source  = "hashicorp/aws"
      version = "~> 6.0"
    }
  }
}

resource "aws_s3_bucket" "notas" {
  bucket = "loja-notas-exemplo"
}

# 1. Quem pode vestir?
data "aws_iam_policy_document" "confianca" {
  statement {
    actions = ["sts:AssumeRole"]
    principals {
      type        = "Service"
      identifiers = ["lambda.amazonaws.com"]
    }
  }
}

resource "aws_iam_role" "leitor" {
  name               = "loja-leitor-de-notas"
  assume_role_policy = data.aws_iam_policy_document.confianca.json
}

# 2. O que pode fazer?
data "aws_iam_policy_document" "ler_notas" {
  statement {
    sid       = "LerArquivos"
    actions   = ["s3:GetObject"]
    resources = ["${aws_s3_bucket.notas.arn}/2026/*"]
  }
  statement {
    sid       = "Listar"
    actions   = ["s3:ListBucket"]
    resources = [aws_s3_bucket.notas.arn]
  }
}

resource "aws_iam_role_policy" "ler_notas" {
  name   = "ler-notas"
  role   = aws_iam_role.leitor.id
  policy = data.aws_iam_policy_document.ler_notas.json
}
```

```bash
aws iam get-role-policy --role-name loja-leitor-de-notas --policy-name ler-notas
```

```json
[
    {
        "Action": "s3:GetObject",
        "Effect": "Allow",
        "Resource": "arn:aws:s3:::loja-notas-exemplo/2026/*",
        "Sid": "LerArquivos"
    },
    {
        "Action": "s3:ListBucket",
        "Effect": "Allow",
        "Resource": "arn:aws:s3:::loja-notas-exemplo",
        "Sid": "Listar"
    }
]
```

Repare no detalhe que mais confunde: `ListBucket` é sobre o **bucket**; `GetObject` é sobre os **arquivos**, com `/*` no fim.

## Os jeitos de prender uma política

| Recurso | Use para |
| --- | --- |
| `aws_iam_role_policy` | Permissão que só este papel tem |
| `aws_iam_policy` e `aws_iam_role_policy_attachment` | A mesma política em vários papéis |
| Só o `attachment` | Uma política pronta da AWS |

```hcl exemplo
resource "aws_iam_role_policy_attachment" "logs" {
  role       = aws_iam_role.leitor.name
  policy_arn = "arn:aws:iam::aws:policy/service-role/AWSLambdaBasicExecutionRole"
}
```

Evite `aws_iam_policy_attachment` (sem o `role` no nome). Ele se considera o **único dono** da política e a arranca de todos os outros papéis da conta.

## Por que não escrever o JSON à mão

O `policy_document` confere a estrutura no plano, aceita [referências](/conceitos/dependencias-no-terraform) sem malabarismo, e junta pedaços com `source_policy_documents`.

## Pessoas

Para pessoas, crie **usuários** o mínimo possível. O caminho atual é o IAM Identity Center, com login pelo navegador, e o Terraform define os conjuntos de permissão.

```ramos
Quem precisa de acesso?
Uma pessoa -> Identity Center
Um serviço da AWS -> Papel
O GitHub Actions -> Papel com OIDC
Um programa fora da AWS, sem OIDC -> Usuário com chave, e uma data para acabar
```

> [!sim] Leia a política em voz alta
>
> “Pode **ler arquivos** do bucket **de notas**, pasta **2026**.” Se você precisar dizer “tudo”, volte e aperte.

> [!nao] `actions = ["*"]` com `resources = ["*"]` para fazer funcionar
>
> Funciona no primeiro dia e fica para sempre. Olhe o erro: ele diz a ação exata que faltou.

> [!atencao] Espere um instante
>
> Um papel recém-criado leva alguns segundos para valer em toda a AWS. Se o próximo recurso reclamar que não pode vesti-lo, aplicar de novo costuma resolver.
