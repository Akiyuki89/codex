> [!definicao]
>
> **`terraform state`** reúne os comandos que leem e arrumam o estado. Eles mexem na **anotação**, e não na infraestrutura.

> [!analogia] Riscar o nome da agenda
>
> Você risca “Tio Zeca” da agenda. O tio **continua vivo**, na casa dele. Só que você não tem mais o telefone. E mudar “Zeca” para “José” na agenda não muda o tio.

```animacao
agenda-do-tio-zeca-terraform
```

## Ler

```hcl main.tf
resource "random_pet" "web" {}
resource "random_pet" "fila" {}
```

```bash
terraform state list
terraform state show random_pet.web
```

```text saída
random_pet.fila
random_pet.web

# random_pet.web:
resource "random_pet" "web" {
    id        = "powerful-elephant"
    length    = 2
    separator = "-"
}
```

Em projeto grande, filtre: `terraform state list | grep rds`.

## Trocar o endereço: mv

Você renomeou `web` para `site` no código. Sem avisar, ele quer recriar:

```text terraform plan
  # random_pet.site will be created
  # random_pet.web will be destroyed
Plan: 1 to add, 0 to change, 1 to destroy.
```

Avise:

```bash
terraform state mv random_pet.web random_pet.site
```

```text saída
Move "random_pet.web" to "random_pet.site"
Successfully moved 1 object(s).
No changes. Your infrastructure matches the configuration.
```

## Esquecer: rm

```bash
terraform state rm random_pet.fila
```

```text saída
Removed random_pet.fila
Successfully removed 1 resource instance(s).
random_pet.site
```

O recurso **continua existindo** na nuvem. O Terraform só não cuida mais dele. Se o bloco continuar no código, o próximo `apply` cria **outro**: apague o bloco também.

Serve para entregar um recurso a outro projeto ou para salvar um banco antes de um `destroy`.

## Baixar uma cópia

```bash
terraform state pull > copia.json
```

Faça isso **antes** de qualquer `mv` ou `rm`. É a sua rede de proteção.

## Comando ou bloco?

| | `state mv` e `state rm` | Blocos `moved` e `removed` |
| --- | --- | --- |
| Onde acontece | No terminal de uma pessoa | No código |
| Passa por revisão | Não | Sim |
| Aparece no plano | Não | Sim |
| Vale para todos os ambientes | Repita em cada um | Sozinho |

Para trabalho em time, os [blocos](/conceitos/blocos-moved-e-removed) ganham.

> [!nao] `terraform state push` para “consertar”
>
> Ele grava por cima do arquivo de todos. Só na [recuperação](/conceitos/recuperar-um-state), com o time avisado.

> [!atencao] Colchetes pedem aspas simples
>
> `terraform state show 'aws_instance.web["api"]'`. Sem elas, o terminal reclama antes de o Terraform ver o comando.
