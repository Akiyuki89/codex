> [!definicao]
>
> O **GitHub Actions** roda o Terraform em um computador do GitHub a cada mudança. São dois arquivos: um para **conferir** e outro para **aplicar**.

> [!analogia] O caixa e o cofre
>
> No pull request, o robô é o **atendente do caixa**: olha, calcula, informa. Na `main`, é o **gerente com a chave do cofre**. São dois crachás diferentes, e o atendente não abre o cofre.

```animacao
atendente-e-gerente-terraform
```

## O que confere

```yaml .github/workflows/plano.yml
name: Plano

on:
  pull_request:
    paths: ["infra/**"]

permissions:
  contents: read
  id-token: write

defaults:
  run:
    working-directory: infra

jobs:
  plano:
    runs-on: ubuntu-latest
    timeout-minutes: 15
    steps:
      - uses: actions/checkout@v7

      - uses: hashicorp/setup-terraform@v4
        with:
          terraform_version: 1.17.3

      - run: terraform fmt -check -recursive

      - uses: aws-actions/configure-aws-credentials@v6
        with:
          role-to-assume: arn:aws:iam::123456789012:role/terraform-plano
          aws-region: sa-east-1

      - run: terraform init -input=false
      - run: terraform validate
      - run: terraform plan -input=false -lock=false
```

O papel `terraform-plano` **só lê**. Se um pull request malicioso tentar aplicar, a nuvem recusa.

## O que aplica

```yaml .github/workflows/aplicar.yml
name: Aplicar

on:
  push:
    branches: [main]
    paths: ["infra/**"]

permissions:
  contents: read
  id-token: write

concurrency:
  group: terraform-producao
  cancel-in-progress: false

defaults:
  run:
    working-directory: infra

jobs:
  aplicar:
    runs-on: ubuntu-latest
    environment: producao
    timeout-minutes: 60
    steps:
      - uses: actions/checkout@v7

      - uses: hashicorp/setup-terraform@v4
        with:
          terraform_version: 1.17.3

      - uses: aws-actions/configure-aws-credentials@v6
        with:
          role-to-assume: arn:aws:iam::123456789012:role/terraform-producao
          aws-region: sa-east-1

      - run: terraform init -input=false
      - run: terraform plan -input=false -out=mudanca.tfplan
      - run: terraform apply -input=false mudanca.tfplan
```

Passei os dois arquivos pelo `actionlint`, que confere workflows:

```bash
actionlint .github/workflows/*.yml
```

```text código de saída
0
```

## As linhas que não podem faltar

| Linha | Sem ela |
| --- | --- |
| `cancel-in-progress: false` | Um push novo **mata** o apply no meio |
| `concurrency.group` | Dois apply disputam a [trava](/conceitos/trava-do-state) |
| `id-token: write` | O login na nuvem falha |
| `environment: producao` | Não há onde pedir aprovação |
| `terraform_version` | O robô usa outra versão, e o estado muda de formato |
| `timeout-minutes` | O padrão são 6 horas de cobrança |

## Mais de uma pasta

```yaml exemplo
strategy:
  fail-fast: false
  max-parallel: 1
  matrix:
    pasta: [producao/rede, producao/dados, producao/loja]
defaults:
  run:
    working-directory: ${{ matrix.pasta }}
```

Com `max-parallel: 1`, vai uma de cada vez. Mas a matriz **não garante a ordem** nem para se uma falhar. Quando a rede precisa vir antes, use jobs separados com `needs`.

> [!nao] `pull_request_target` para “conseguir usar os segredos” em contribuições de fora
>
> Esse evento dá os seus segredos a código escrito por estranhos. É uma das falhas mais exploradas em repositórios públicos.

> [!atencao] Fixe as actions pelo commit
>
> `actions/checkout@v7` é uma etiqueta, e etiqueta pode mudar de lugar. Em repositório que mexe com produção, use o hash completo do commit, com a versão em um comentário. O Renovate mantém os dois.
