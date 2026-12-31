> [!definicao]
>
> O **tipo** diz que espécie de valor cabe ali. Escrever o tipo faz o Terraform recusar o valor errado antes de tocar na nuvem.

> [!analogia] Os potes da cozinha
>
> A **lista** é a fila do café: tem primeiro, segundo e terceiro. O **conjunto** é um saco de feijão: não há ordem. O **mapa** é a prateleira com etiquetas: “sal”, “açúcar”. O **objeto** é a ficha do produto: nome, preço e validade, cada campo de um jeito.

```animacao
potes-da-cozinha-terraform
```

## Os que guardam um valor

| Tipo | Exemplo |
| --- | --- |
| `string` | `"sa-east-1"` |
| `number` | `3` ou `0.5` |
| `bool` | `true` ou `false` |

## Os que guardam vários

```hcl variaveis.tf
variable "zonas" {
  type    = list(string)
  default = ["a", "b", "a"]
}

variable "portas" {
  type    = set(number)
  default = [443, 80, 443]
}

variable "donos" {
  type    = map(string)
  default = { site = "ana", api = "bia" }
}
```

Veja o que cada um guardou:

```text var.zonas
tolist([
  "a",
  "b",
  "a",
])
```

```text var.portas
toset([
  80,
  443,
])
```

A lista manteve a ordem e a repetição. O conjunto jogou fora o 443 repetido e não promete ordem.

| Quero pegar | Escreva |
| --- | --- |
| O primeiro da lista | `var.zonas[0]` |
| O dono da API | `var.donos["api"]` |
| Um item do conjunto | Não dá por posição; percorra com `for` |

## A ficha: object

```hcl servidor.tf
variable "servidor" {
  type = object({
    nome    = string
    memoria = optional(number, 512)
    publico = optional(bool, false)
  })
  default = { nome = "api" }
}
```

Só o nome é obrigatório. O resto tem padrão:

```text var.servidor
{
  "memoria" = 512
  "nome" = "api"
  "publico" = false
}
```

O formato mais útil do dia a dia junta os dois: um **mapa de fichas**.

```hcl um mapa de fichas
variable "servidores" {
  type = map(object({
    memoria = number
    copias  = optional(number, 1)
  }))
}
```

## O tipo protege

Alguém informou um texto onde cabia uma lista:

```text zonas = "a"
Planning failed. Terraform encountered an error while generating this plan.
╷
│ Error: Invalid value for input variable
│ 
│   on erro.tfvars line 1:
│    1: zonas = "a"
│ 
│ The given value is not suitable for var.zonas declared at
│ variaveis.tf:1,1-17: list of string required, but have string.
```

O erro veio em um segundo, e não no meio da criação da rede.

## Conversões

O Terraform converte quando não há dúvida: `"3"` vira `3` onde se pede número. Já `"três"` dá erro.

> [!nao] `type = any` por preguiça
>
> Ele aceita qualquer coisa, inclusive o erro. Use só quando o módulo apenas repassa o valor.

> [!atencao] list ou set?
>
> Vai usar com `for_each`? Use `set`. A ordem tem significado, como em uma fila de prioridade? Use `list`. Na dúvida, um `map` com nomes claros costuma envelhecer melhor.
