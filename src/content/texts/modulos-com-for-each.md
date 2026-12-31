> [!definicao]
>
> O bloco `module` aceita **`for_each`** e **`count`**. Com um mapa de valores, uma chamada cria várias cópias do módulo inteiro.

> [!analogia] O carimbo e a lista de convidados
>
> Um carimbo só, e uma lista de nomes. Para cada nome, você carimba um convite e escreve o nome. Tirou alguém da lista? Só **aquele** convite vai para o lixo.

```animacao
carimbo-de-convite-terraform
```

## Uma lista de sites

```hcl modulos/site/main.tf
variable "nome" {
  type = string
}

variable "visitas" {
  type = number
}

resource "random_pet" "sufixo" {}

resource "terraform_data" "site" {
  input = var.visitas > 1000 ? "grande" : "pequeno"
}

output "tamanho" {
  value = terraform_data.site.output
}
```

```hcl main.tf
locals {
  sites = {
    loja    = { visitas = 50000 }
    blog    = { visitas = 800 }
    suporte = { visitas = 120 }
  }
}

module "site" {
  source   = "./modulos/site"
  for_each = local.sites

  nome    = each.key
  visitas = each.value.visitas
}

output "tamanhos" {
  value = { for nome, m in module.site : nome => m.tamanho }
}
```

```text terraform apply
Apply complete! Resources: 6 added, 0 changed, 0 destroyed.
Outputs:
tamanhos = {
  "blog" = "pequeno"
  "loja" = "grande"
  "suporte" = "pequeno"
}
```

## Tirar um

Apague a linha `blog`:

```text terraform plan
  # module.site["blog"].random_pet.sufixo will be destroyed
  # module.site["blog"].terraform_data.site will be destroyed
Plan: 0 to add, 0 to change, 2 to destroy.
```

Só o blog sai. Os outros dois nem aparecem.

## Ler as saídas

| Quero | Escrevo |
| --- | --- |
| De um só | `module.site["loja"].tamanho` |
| De todos, em um mapa | `{ for k, m in module.site : k => m.tamanho }` |
| De todos, em uma lista | `values(module.site)[*].tamanho` |

## Ligar e desligar

Para “cria ou não cria”, use `count`:

```hcl exemplo
module "monitoramento" {
  source = "./modulos/monitoramento"
  count  = var.ambiente == "producao" ? 1 : 0
}
```

A partir daí, ele é uma lista: `one(module.monitoramento[*].endereco)` devolve o valor, ou `null` se não existe.

## A lista vinda de um arquivo

```hcl exemplo
locals {
  sites = yamldecode(file("${path.module}/sites.yaml"))
}
```

O time de conteúdo edita um YAML, e ninguém precisa saber HCL para pedir um site novo.

> [!nao] Usar o `for_each` para fazer ambientes
>
> `for_each = toset(["dev", "producao"])` põe os dois no **mesmo estado**. Um erro no teste derruba a produção. [Ambientes se separam em pastas](/conceitos/pastas-por-ambiente).

> [!atencao] Chave conhecida desde o plano
>
> As chaves precisam ser conhecidas **antes** do `apply`. Um identificador que a nuvem ainda vai criar não serve; um nome escrito por você, sim.
