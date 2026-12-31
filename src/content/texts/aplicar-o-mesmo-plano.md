> [!definicao]
>
> Um **plano salvo** com `-out` é uma lista fechada. O `apply` desse arquivo executa aquelas ações e **nenhuma outra**.

> [!analogia] O contrato assinado
>
> Você leu e assinou um contrato de duas páginas. Na hora de cumprir, aparece um com três. “É quase igual”, dizem. Não: vale **o que você assinou**, com aquelas páginas.

```animacao
contrato-de-duas-paginas-terraform
```

## A recusa automática

Guardo um plano. Antes de aplicar, outra pessoa muda a infraestrutura:

```hcl main.tf
variable "tamanho" {
  default = 1
}

resource "random_pet" "servidor" {
  length = var.tamanho
}
```

```bash
terraform plan -out=meu.tfplan
terraform apply -var tamanho=3   # o colega, no meio do caminho
terraform apply meu.tfplan
```

```text saída
╷
│ Error: Saved plan is stale
│ 
│ The given plan file can no longer be applied because the state was changed
│ by another operation after the plan was created.
╵
```

`stale` é “velho”. O plano foi feito sobre um mundo que não existe mais, e o Terraform **não** tenta adivinhar.

## Levar de um job ao outro

```yaml .github/workflows/aplicar.yml
name: Aplicar

on:
  push:
    branches: [main]

permissions:
  contents: read
  id-token: write

concurrency:
  group: terraform-producao
  cancel-in-progress: false

env:
  TF_IN_AUTOMATION: "1"

jobs:
  planejar:
    runs-on: ubuntu-latest
    outputs:
      mudou: ${{ steps.plano.outputs.exitcode }}
    steps:
      - uses: actions/checkout@v7
      - uses: hashicorp/setup-terraform@v4
        with:
          terraform_version: 1.17.3
      - uses: aws-actions/configure-aws-credentials@v6
        with:
          role-to-assume: arn:aws:iam::123456789012:role/terraform-plano
          aws-region: sa-east-1
      - run: terraform init -input=false
      - id: plano
        run: terraform plan -input=false -lock=false -detailed-exitcode -out=mudanca.tfplan
        continue-on-error: true
      - if: steps.plano.outputs.exitcode == '1'
        run: exit 1
      - uses: actions/upload-artifact@v7
        with:
          name: plano
          path: mudanca.tfplan
          retention-days: 1

  aplicar:
    needs: planejar
    if: needs.planejar.outputs.mudou == '2'
    runs-on: ubuntu-latest
    environment: producao
    steps:
      - uses: actions/checkout@v7
      - uses: hashicorp/setup-terraform@v4
        with:
          terraform_version: 1.17.3
      - uses: aws-actions/configure-aws-credentials@v6
        with:
          role-to-assume: arn:aws:iam::123456789012:role/terraform-producao
          aws-region: sa-east-1
      - uses: actions/download-artifact@v8
        with:
          name: plano
      - run: terraform init -input=false
      - run: terraform apply -input=false mudanca.tfplan
```

```text actionlint
nenhum problema
```

O segundo job espera a aprovação do ambiente `producao`. Quem aprova lê o plano no log do **primeiro**, e é aquele arquivo que será aplicado. Se nada mudou (código 0), ninguém é incomodado.

## O que precisa ser igual

O arquivo só funciona se, nos dois jobs, forem iguais:

- a **versão** do Terraform;
- os **providers** (por isso o lock file vai no Git);
- o **código** e a **pasta**;
- o **sistema**: um plano feito no Windows não aplica no Linux.

## O segredo dentro do arquivo

O plano guarda os valores **sem esconder**, inclusive senhas. Por isso `retention-days: 1`. Em repositório **público**, qualquer pessoa com conta baixa o artefato: não use este desenho lá.

> [!nao] `terraform apply -auto-approve` depois da aprovação
>
> Ele faz um plano **novo** e o executa sem mostrar. O que foi aprovado e o que foi aplicado podem ser coisas diferentes.

> [!atencao] O plano do pull request serve?
>
> Quase nunca. Entre o pull request e o merge, outra mudança costuma entrar, e ele fica velho. Ele serve para **revisar**. O que se aplica nasce na `main`.
