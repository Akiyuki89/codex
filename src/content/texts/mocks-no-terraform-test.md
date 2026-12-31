> [!definicao]
>
> Um **mock** é um provider de mentira. Ele responde como se tivesse criado tudo, com valores inventados, e não fala com ninguém.

> [!analogia] O dublê do filme
>
> Para ensaiar a luz e a câmera, não é preciso o ator famoso. Um dublê fica no lugar. Você ajusta tudo com calma e **sem pagar o cachê**. Mas o dublê não diz se o ator vai decorar o texto.

```animacao
duble-do-ator-terraform
```

## Um módulo da AWS

```hcl main.tf
terraform {
  required_providers {
    aws = {
      source  = "hashicorp/aws"
      version = "~> 6.0"
    }
  }
}

variable "nome" {
  type = string
}

resource "aws_s3_bucket" "este" {
  bucket = "ipe-${var.nome}"
}

data "aws_iam_policy_document" "leitura" {
  statement {
    actions   = ["s3:GetObject"]
    resources = ["${aws_s3_bucket.este.arn}/*"]
  }
}

resource "aws_iam_policy" "leitura" {
  name   = "ler-${var.nome}"
  policy = data.aws_iam_policy_document.leitura.json
}

output "arn" {
  value = aws_s3_bucket.este.arn
}
```

## O teste, sem AWS

```hcl tests/sem_nuvem.tftest.hcl
mock_provider "aws" {
  mock_resource "aws_s3_bucket" {
    defaults = {
      arn = "arn:aws:s3:::ipe-fotos"
    }
  }

  mock_data "aws_iam_policy_document" {
    defaults = {
      json = "{}"
    }
  }
}

variables {
  nome = "fotos"
}

run "nomes_no_padrao" {
  assert {
    condition     = aws_s3_bucket.este.bucket == "ipe-fotos"
    error_message = "Bucket fora do padrão."
  }

  assert {
    condition     = output.arn == "arn:aws:s3:::ipe-fotos"
    error_message = "ARN errado."
  }
}

run "politica_so_do_bucket" {
  assert {
    condition     = one(data.aws_iam_policy_document.leitura.statement[0].resources) == "arn:aws:s3:::ipe-fotos/*"
    error_message = "A política deveria valer só para este bucket."
  }
}
```

```text terraform test, sem nenhuma credencial
tests/sem_nuvem.tftest.hcl... in progress
  run "nomes_no_padrao"... pass
  run "politica_so_do_bucket"... pass
tests/sem_nuvem.tftest.hcl... tearing down
tests/sem_nuvem.tftest.hcl... pass

Success! 2 passed, 0 failed.
tempo: 1,2 s
```

Nada foi criado, e rodei **sem credenciais** no ambiente.

## Sem os defaults

O dublê inventa uma sequência de letras para cada campo calculado. Para um `arn`, o provider reclama, porque a política exige o formato certo. Por isso fixei dois valores. A regra prática: deixe inventar, e fixe só o que der erro.

## Trocar uma peça só

```hcl exemplo
run "com_rede_falsa" {
  override_data {
    target = data.aws_vpc.principal
    values = {
      id         = "vpc-123"
      cidr_block = "10.0.0.0/16"
    }
  }
}
```

`override_resource`, `override_data` e `override_module` substituem um item e deixam o resto como está.

## O que o mock não prova

```ramos
O mock responde?
O nome segue o padrão? -> Sim
A política aponta para o bucket certo? -> Sim
A AWS aceita esta combinação? -> Não
Este nome já é de outra pessoa? -> Não
```

Por isso, muitos times usam os dois: mocks a cada pull request, e um `apply` de verdade uma vez por noite.

> [!nao] Fixar todos os valores
>
> O teste passa a conferir o que você mesmo escreveu. Se o módulo mudar, ele continua verde.

> [!atencao] Combina com um provider real
>
> Um arquivo de teste pode ter o `mock_provider "aws"` e usar o `random` de verdade. O que é barato e local não precisa de dublê.
