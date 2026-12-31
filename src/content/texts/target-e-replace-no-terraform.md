> [!definicao]
>
> **`-target`** aplica só um pedaço do projeto. **`-replace`** manda apagar e recriar uma peça, mesmo sem mudança no código.

> [!analogia] A caixa de emergência
>
> “Quebre o vidro em caso de incêndio.” O machado funciona. Mas quem usa o machado **todo dia** para abrir a porta tem um problema na porta.

```animacao
vidro-de-emergencia-terraform
```

## -replace: trocar o que quebrou

O servidor está ligado, mas o disco corrompeu. Para o Terraform, está tudo igual:

```hcl main.tf
resource "random_pet" "servidor" {}

resource "local_file" "site" {
  filename = "site.txt"
  content  = "servido por ${random_pet.servidor.id}"
}

resource "local_file" "outro" {
  filename = "outro.txt"
  content  = "não tenho nada com isso"
}
```

```bash
terraform plan -replace=random_pet.servidor
```

```text saída
  # local_file.site must be replaced
  # random_pet.servidor will be replaced, as requested
Plan: 2 to add, 0 to change, 2 to destroy.
```

O `site` entrou na lista porque usa o nome do servidor. O `outro` ficou de fora.

Você vai encontrar `terraform taint` em textos antigos. Ele fazia parecido, só que marcava o estado **antes** de você ver o plano. Prefira `-replace`.

## -target: só um pedaço

Mudei os dois arquivos, mas quero aplicar só um:

```bash
terraform plan -target=local_file.outro
```

```text saída
  # local_file.outro must be replaced
Plan: 1 to add, 0 to change, 1 to destroy.
│ Warning: Resource targeting is in effect
│ result of this plan may not represent all of the changes requested by the
```

Repare no aviso: o próprio Terraform diz que o resultado pode ficar **incompleto**.

## O que o -target deixa para trás

- O código diz uma coisa, e a nuvem, outra, até alguém aplicar o resto.
- O próximo colega roda `apply` e leva a **sua** mudança junto, sem saber.

**Se você usou -target**

```fluxo
Resolva a emergência
Rode terraform plan, sem -target
Aplique ou desfaça o que sobrou
```

## Quando faz sentido

| Situação | Opção |
| --- | --- |
| Uma peça está com defeito | `-replace` |
| O plano inteiro falha, e você precisa consertar uma peça primeiro | `-target` |
| O projeto demora demais, e você só mexe em um canto | [Divida o estado](/conceitos/dividir-o-state-em-camadas) |

> [!nao] `-target` no robô de CI
>
> Se o pipeline precisa disso sempre, são dois projetos morando no mesmo estado.

> [!atencao] Aspas no terminal
>
> Endereço com colchetes precisa de aspas simples: `-replace='aws_instance.web["api"]'`. Sem elas, o shell tenta interpretar os colchetes.
