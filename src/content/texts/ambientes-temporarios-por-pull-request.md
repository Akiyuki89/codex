> [!definicao]
>
> Um **ambiente temporário** é uma cópia pequena do sistema que existe só enquanto o pull request está aberto. Quem revisa abre o endereço e **usa** a mudança.

> [!analogia] A barraca da feira
>
> Monta-se cedo, atende o dia todo e **desmonta no fim**. A praça volta a ser praça. O problema é a barraca que ninguém desmontou: no mês seguinte, há quinze, e ninguém sabe de quem são.

```animacao
barraca-da-feira-terraform
```

## O número no nome

```hcl main.tf
variable "pr" {
  type        = number
  description = "Número do pull request."
}

locals {
  nome = "loja-pr-${var.pr}"
}

resource "random_pet" "servidor" {
  prefix = local.nome
}

output "endereco" {
  value = "https://${local.nome}.teste.exemplo.com"
}
```

## Nascer e morrer

```bash
# abriu o pull request 87
terraform workspace select -or-create pr-87
terraform apply -auto-approve -var pr=87

# fechou
terraform destroy -auto-approve -var pr=87
terraform workspace select default
terraform workspace delete pr-87
```

```text saída
Created and switched to workspace "pr-87"!
endereco = "https://loja-pr-87.teste.exemplo.com"
Destroy complete! Resources: 1 destroyed.
Switched to workspace "default".
Deleted workspace "pr-87"!
```

## O workflow

```yaml .github/workflows/previa.yml
name: Prévia

on:
  pull_request:
    types: [opened, synchronize, reopened, closed]

permissions:
  contents: read
  id-token: write

concurrency:
  group: previa-${{ github.event.number }}
  cancel-in-progress: false

env:
  TF_VAR_pr: ${{ github.event.number }}

jobs:
  previa:
    if: github.event.pull_request.head.repo.full_name == github.repository
    runs-on: ubuntu-latest
    environment: previa
    steps:
      - uses: actions/checkout@v7
      - uses: hashicorp/setup-terraform@v4
        with:
          terraform_version: 1.17.3
      - uses: aws-actions/configure-aws-credentials@v6
        with:
          role-to-assume: arn:aws:iam::210987654321:role/terraform-previa
          aws-region: sa-east-1
      - run: terraform init -input=false
      - run: terraform workspace select -or-create "pr-$TF_VAR_pr"

      - if: github.event.action != 'closed'
        run: terraform apply -input=false -auto-approve

      - if: github.event.action == 'closed'
        run: |
          terraform destroy -input=false -auto-approve
          terraform workspace select default
          terraform workspace delete "pr-$TF_VAR_pr"
```

```text actionlint
nenhum problema
```

Dois detalhes de segurança: a condição `if` ignora contribuições de **fora**, e a conta (`2109…`) é **outra**, longe da produção.

## Rápido e barato

| Peça | No ambiente temporário |
| --- | --- |
| Rede | Uma só, **dividida** por todos |
| Banco | Um servidor comum, com um banco por pull request |
| Serviço | O menor tamanho, uma cópia |
| Certificado | Um só, para `*.teste.exemplo.com` |

Criar um RDS leva dez minutos. Criar um banco **dentro** de um que já existe leva um segundo.

## A faxina

Um `destroy` falha, alguém apaga o workspace à mão: sempre sobra algo. Um workflow noturno lista os workspaces `pr-*`, compara com os pull requests abertos e destrói os que ficaram.

```bash exemplo
for w in $(terraform workspace list | grep -oE 'pr-[0-9]+'); do
  estado=$(gh pr view "${w#pr-}" --json state --jq .state)
  [ "$estado" = "OPEN" ] || echo "sobrou: $w"
done
```

Comece só listando, como acima. Quando confiar na lista, troque o `echo` pelo `destroy`.

## Vale a pena?

```ramos
Quem vai abrir o endereço?
Design, produto ou cliente querem ver -> Sim
Só quem programa, e roda na própria máquina -> Provavelmente não
É só um site estático -> Netlify e Vercel já fazem, sem Terraform
```

> [!nao] `prevent_destroy` em um módulo usado aqui
>
> O `destroy` falha para sempre, e os ambientes se acumulam. Como o `lifecycle` não aceita variável, separe o que é protegido do que é descartável.

> [!atencao] Dê um prazo
>
> Uma etiqueta `apagar-depois-de` com a data ajuda a faxina. Pull request aberto há 30 dias quase nunca precisa mais do ambiente.
