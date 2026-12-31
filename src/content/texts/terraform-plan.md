> [!definicao]
>
> **`terraform plan`** mostra o que seria criado, alterado e apagado, **sem fazer nada**. É a sua chance de dizer “não”.

> [!analogia] O orçamento do mecânico
>
> Antes de abrir o motor, ele entrega o papel: trocar isto, ajustar aquilo, **jogar fora** esta peça. Você lê com calma, principalmente a linha do “jogar fora”. Só assina depois.

```animacao
orcamento-do-mecanico-terraform
```

## Um plano com tudo

O projeto tinha três arquivos. Mudei um, apaguei outro e criei um novo:

```hcl main.tf
resource "random_pet" "servidor" {
  length = 3
}

resource "terraform_data" "config" {
  input = "memoria=1024"
}

resource "local_file" "novo" {
  filename = "novo.txt"
  content  = "olá"
}
```

```bash
terraform plan
```

```text saída
Terraform used the selected providers to generate the following execution
plan. Resource actions are indicated with the following symbols:
  + create
  ~ update in-place
  - destroy
-/+ destroy and then create replacement
Terraform will perform the following actions:
  # local_file.novo will be created
  + resource "local_file" "novo" {
      + content              = "olá"
      + filename             = "novo.txt"
      + id                   = (known after apply)
    }
  # local_file.velho will be destroyed
  # (because local_file.velho is not in configuration)
  - resource "local_file" "velho" {
      - content              = "tchau" -> null
      - filename             = "velho.txt" -> null
      - id                   = "8a1f…" -> null
    }
  # random_pet.servidor must be replaced
-/+ resource "random_pet" "servidor" {
      ~ id        = "loyal-tarpon" -> (known after apply)
      ~ length    = 2 -> 3 # forces replacement
        # (1 unchanged attribute hidden)
    }
  # terraform_data.config will be updated in-place
  ~ resource "terraform_data" "config" {
        id     = "5c2e…"
      ~ input  = "memoria=512" -> "memoria=1024"
      ~ output = "memoria=512" -> (known after apply)
    }
Plan: 2 to add, 1 to change, 2 to destroy.
```

## Como ler, na ordem

1. **A última linha.** `2 to destroy`. Eu esperava apagar alguma coisa? Se a resposta for não, pare.
2. **Os títulos com `#`.** Quem é destruído? Quem é trocado?
3. **`# forces replacement`.** Mostra **qual campo** causou a troca.
4. **O resto**, por alto.

## O dicionário

| Aparece | Significa |
| --- | --- |
| `+` | Criar |
| `~` | Alterar no lugar |
| `-` | Apagar |
| `-/+` | Apagar e criar outro |
| `+/-` | Criar outro e depois apagar |
| `<=` | Ler um data source só na hora do apply |
| `(known after apply)` | Só saberei depois de criar |
| `(sensitive value)` | Sei, mas não vou mostrar |
| `# (3 unchanged attributes hidden)` | Há mais campos, iguais a antes |

## Guardar o plano

```bash
terraform plan -out=mudanca.tfplan
terraform apply mudanca.tfplan
```

Sem isso, o `apply` faz um plano **novo**, e o mundo pode ter mudado nesses dez minutos.

## Outras opções

| Opção | Para quê |
| --- | --- |
| `-detailed-exitcode` | Sai com 0 se nada muda, 2 se há mudança, 1 se deu erro |
| `-destroy` | Mostra o plano de apagar tudo |
| `-refresh-only` | Só mostra o que mudou por fora |
| `-minimal-refresh` | Consulta na nuvem só o que tem mudança proposta. Desde a 1.17 |
| `-var-file` | Usa um arquivo de [variáveis](/conceitos/arquivos-tfvars) |

> [!sim] Leia o plano em voz alta para um colega
>
> “Vou apagar o banco e…” Muita gente parou nessa frase.

> [!nao] Rolar até o fim e digitar yes
>
> O plano que ninguém lê é uma formalidade. O acidente mais comum com Terraform estava escrito na tela.

> [!atencao] Plano limpo não é garantia
>
> Ele não sabe se há cota, se o nome já é de outra pessoa ou se falta permissão para criar. Isso só aparece no `apply`.
