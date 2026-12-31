> [!definicao]
>
> Uma etiqueta **obrigatória** é verificada por um programa. Sem ela, o plano não passa.

> [!analogia] O correio sem remetente
>
> O balcão não aceita pacote sem remetente. Não é implicância: se o endereço estiver errado, **para onde volta**? O melhor momento de exigir é no balcão, e não quando o pacote já se perdeu.

```animacao
pacote-sem-remetente-terraform
```

## Primeira barreira: não depender da memória

```hcl main.tf
terraform {
  required_providers {
    aws = {
      source  = "hashicorp/aws"
      version = "~> 6.0"
    }
  }
}

provider "aws" {
  default_tags {
    tags = {
      projeto  = "loja"
      ambiente = "producao"
    }
  }
}

resource "aws_sns_topic" "pedidos" {
  name = "loja-pedidos"
  tags = {
    dono = "time-pagamentos"
  }
}

resource "aws_sns_topic" "avisos" {
  name = "loja-avisos"
}
```

As duas do provider chegam a todos. Falta o `dono` em um deles.

## Segunda barreira: conferir o plano

No JSON do plano, `tags_all` é a soma das etiquetas do recurso com as do provider:

```text jq, no plano
{"recurso":"aws_sns_topic.avisos","etiquetas":{"ambiente":"producao","projeto":"loja"}}
{"recurso":"aws_sns_topic.pedidos","etiquetas":{"ambiente":"producao","dono":"time-pagamentos","projeto":"loja"}}
```

A regra compara com a lista exigida:

```text politica/etiquetas.rego
package terraform

exigidas := {"projeto", "ambiente", "dono"}

deny contains msg if {
  some r in input.resource_changes
  "create" in r.change.actions
  tem := {chave | some chave, _ in r.change.after.tags_all}
  faltam := exigidas - tem
  count(faltam) > 0
  msg := sprintf("%s: falta a etiqueta %s", [r.address, concat(", ", faltam)])
}
```

```bash
opa eval --format pretty -d politica -i plano.json data.terraform.deny
```

```text saída
[
  "aws_sns_topic.avisos: falta a etiqueta dono"
]
```

A mensagem diz **onde** e **o quê**. Resolve-se em dez segundos.

## Terceira barreira: a própria nuvem

| Nuvem | Recurso | Faz |
| --- | --- | --- |
| AWS | Tag Policies | Padroniza os valores aceitos |
| AWS | Service Control Policy | Recusa a criação sem a etiqueta |
| Azure | Azure Policy | Recusa ou acrescenta |
| Google Cloud | Organization Policy | Restringe por etiquetas de política |

Ela pega também o que foi feito **fora** do Terraform.

## Valores, e não só presença

`dono = "asdf"` passa na verificação. Limite os valores na origem:

```hcl exemplo
variable "dono" {
  type        = string
  description = "Time responsável."

  validation {
    condition     = contains(["time-pagamentos", "time-catalogo", "plataforma"], var.dono)
    error_message = "Use um time que existe. A lista está em docs/times.md."
  }
}
```

> [!sim] Limpe o passado aos poucos
>
> Barre só os recursos **novos** (`"create" in actions`, como acima). Cobrar os antigos junto trava o time inteiro.

> [!nao] Exigir dez etiquetas
>
> As pessoas preenchem com qualquer coisa para passar. Três ou quatro, verificadas, valem mais.

> [!atencao] Nem tudo aceita etiqueta
>
> Alguns recursos não têm o campo, e o `tags_all` vem nulo. A regra completa precisa ignorá-los, ou acusará o que não tem conserto.
