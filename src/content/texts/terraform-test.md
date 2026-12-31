> [!definicao]
>
> **`terraform test`** executa arquivos `.tftest.hcl`. Cada bloco `run` planeja ou aplica o módulo e confere se o resultado é o esperado.

> [!analogia] A prova do bolo
>
> Antes de vender a receita, você faz **um bolo pequeno**, corta, prova e joga o resto fora. Também testa o contrário: “e se eu esquecer o fermento, a receita **avisa**?”.

```animacao
bolo-de-teste-terraform
```

## O módulo

```hcl main.tf
variable "nome" {
  type = string
  validation {
    condition     = can(regex("^[a-z][a-z0-9-]*$", var.nome))
    error_message = "Só minúsculas, números e hífen."
  }
}

variable "ambiente" {
  type    = string
  default = "dev"
}

resource "random_id" "sufixo" {
  byte_length = 2
}

resource "terraform_data" "bucket" {
  input = {
    nome    = "ipe-${var.ambiente}-${var.nome}-${random_id.sufixo.hex}"
    versoes = var.ambiente == "producao"
  }
}

output "nome" {
  value = terraform_data.bucket.output.nome
}

output "versoes" {
  value = terraform_data.bucket.output.versoes
}
```

## Os testes

```hcl tests/bucket.tftest.hcl
variables {
  nome = "fotos"
}

run "nome_completo" {
  command = apply

  assert {
    condition     = startswith(output.nome, "ipe-dev-fotos-")
    error_message = "O nome saiu ${output.nome}."
  }
}

run "producao_guarda_versoes" {
  command = apply

  variables {
    ambiente = "producao"
  }

  assert {
    condition     = output.versoes
    error_message = "Produção precisa guardar versões."
  }
}

run "recusa_nome_errado" {
  command = plan

  variables {
    nome = "Minhas Fotos"
  }

  expect_failures = [var.nome]
}
```

```bash
terraform init
terraform test
```

```text saída
tests/bucket.tftest.hcl... in progress
  run "nome_completo"... pass
  run "producao_guarda_versoes"... pass
  run "recusa_nome_errado"... pass
tests/bucket.tftest.hcl... tearing down
tests/bucket.tftest.hcl... pass

Success! 3 passed, 0 failed.
```

O terceiro é um teste **de recusa**: ele passa quando o módulo reclama.

## Quando quebra

Alguém troca `producao` por `prod` no módulo:

```text terraform test
tests/bucket.tftest.hcl... in progress
  run "nome_completo"... pass
  run "producao_guarda_versoes"... fail
│ Error: Test assertion failed
│   on tests/bucket.tftest.hcl line 22, in run "producao_guarda_versoes":
│   22:     condition     = output.versoes
│     │ output.versoes is false
│ Produção precisa guardar versões.
  run "recusa_nome_errado"... pass
tests/bucket.tftest.hcl... tearing down
tests/bucket.tftest.hcl... fail
Failure! 2 passed, 1 failed.
```

Este erro passaria pelo `validate` e pelo `plan`. Só apareceria no dia em que alguém precisasse da versão antiga de um arquivo.

## plan ou apply

| `command` | Cria de verdade? | Tempo | Confere |
| --- | --- | --- | --- |
| `plan` | Não | Segundos | Valores conhecidos antes |
| `apply` | **Sim**, e apaga no fim | Minutos | Tudo |

Com `apply` na nuvem, o teste **custa dinheiro** e precisa de credenciais. Use uma conta só para isso.

## Opções úteis

| Opção | Faz |
| --- | --- |
| `-filter=tests/bucket.tftest.hcl` | Roda só um arquivo |
| `-verbose` | Mostra o plano de cada `run` |
| `-junit-xml=r.xml` | Relatório que o CI entende |

> [!sim] Teste as decisões do módulo
>
> “Em produção guarda versões” é uma decisão sua. “O bucket existe” é trabalho do provider, e ele já foi testado.

> [!nao] Interromper com `Ctrl+C` duas vezes
>
> O teste não consegue apagar o que criou, e ele fica cobrando. Interrompa uma vez e espere.

> [!atencao] Os `run` se lembram
>
> Eles rodam em ordem e dividem o mesmo estado. O segundo encontra o que o primeiro criou. É útil para testar uma **atualização**, e confunde quem espera um começo limpo.
