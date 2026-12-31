> [!definicao]
>
> **Nome** é como você reconhece o recurso. **Etiqueta** (*tag*) é um par de chave e valor preso nele, que serve para filtrar, dividir a conta e saber quem procurar.

> [!analogia] Os potes da geladeira
>
> Um pote com “feijão, terça, da Ana” é útil. Um pote sem nada fica lá três semanas, porque ninguém sabe se é importante e **ninguém tem coragem de jogar fora**.

```animacao
pote-sem-etiqueta-terraform
```

## Um padrão de nome

```hcl main.tf
variable "ambiente" {
  default = "prd"
}

locals {
  prefixo = "ipe-${var.ambiente}"

  etiquetas = {
    projeto    = "loja"
    ambiente   = var.ambiente
    dono       = "time-pagamentos"
    criado-por = "terraform"
  }
}

output "nomes" {
  value = {
    rede  = "${local.prefixo}-rede"
    banco = "${local.prefixo}-loja-banco"
    fila  = "${local.prefixo}-loja-pedidos"
  }
}
```

```text terraform apply
nomes = {
  "banco" = "ipe-prd-loja-banco"
  "fila" = "ipe-prd-loja-pedidos"
  "rede" = "ipe-prd-rede"
}
```

Empresa, ambiente, sistema, função. Do geral para o específico, para que a lista em ordem alfabética já saia agrupada.

| Cuide de | Por quê |
| --- | --- |
| Minúsculas e hífen | É o que quase todo serviço aceita |
| Nomes curtos | Um balanceador da AWS aceita só 32 caracteres |
| Nada de acento | Vários serviços recusam |
| Nada de número de série | `servidor3` não informa nada |

## Etiquetas em tudo, de uma vez

```hcl AWS
provider "aws" {
  region = "sa-east-1"

  default_tags {
    tags = local.etiquetas
  }
}
```

Todos os recursos desse provider recebem as quatro. No Google Cloud, o equivalente é `default_labels`. No Azure, não há um padrão no provider: passe `tags = local.etiquetas` em cada recurso.

## Quais etiquetas

| Etiqueta | Responde |
| --- | --- |
| `projeto` | O que é isto? |
| `ambiente` | Posso desligar? |
| `dono` | Quem eu chamo? |
| `criado-por` | Posso mudar no painel? |

Precisa dividir custos? Acrescente `centro-de-custo`, e ative a etiqueta na página de faturamento. Sem ativar, ela não aparece no relatório.

## O que elas permitem

- **Custo por time**, em um relatório.
- **Desligar à noite** tudo que tem `ambiente = dev`.
- **Achar os órfãos**: o que não tem `criado-por` foi feito à mão.

> [!sim] Times, e não pessoas
>
> `dono = ana` fica velho quando a Ana muda de área. `dono = time-pagamentos` dura.

> [!nao] Dado pessoal ou senha em etiqueta
>
> Elas aparecem em relatórios, em registros e para muita gente. Não são lugar de segredo.

> [!atencao] Renomear custa caro
>
> Mudar uma etiqueta é inofensivo. Mudar o **nome** de muitos recursos obriga a recriá-los. Acerte o padrão antes do primeiro `apply`.
