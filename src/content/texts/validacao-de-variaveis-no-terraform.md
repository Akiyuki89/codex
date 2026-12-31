> [!definicao]
>
> O bloco **`validation`** é uma regra para o valor de uma variável. Se a regra não é cumprida, o Terraform para na hora, com a **sua** mensagem.

> [!analogia] A régua do parque
>
> “Para entrar no brinquedo, é preciso ter 1,20 m.” A régua fica **na entrada da fila**, e não lá em cima, com o carrinho já andando.

```animacao
regua-do-parque-terraform
```

## A primeira regra

```hcl main.tf
variable "ambiente" {
  type        = string
  description = "teste, homologacao ou producao"

  validation {
    condition     = contains(["teste", "homologacao", "producao"], var.ambiente)
    error_message = "O ambiente deve ser teste, homologacao ou producao. Recebi: ${var.ambiente}."
  }
}
```

```bash
terraform plan -var="ambiente=prod"
```

```text saída
│ Error: Invalid value for variable
│ 
│   on main.tf line 1:
│    1: variable "ambiente" {
│     ├────────────────
│     │ var.ambiente is "prod"
│ 
│ O ambiente deve ser teste, homologacao ou producao. Recebi: prod.
│ 
│ This was checked by the validation rule at main.tf:5,3-13.
╵
```

Sem a regra, `prod` passaria. Você teria uma rede chamada `ipe-prod` ao lado da `ipe-producao`, e uma tarde inteira para entender por quê.

## Receitas prontas

```hcl receitas
# Tamanho do texto
condition = length(var.nome) >= 3 && length(var.nome) <= 20

# Só letras minúsculas, números e hífen
condition = can(regex("^[a-z][a-z0-9-]+$", var.nome))

# Número dentro de uma faixa
condition = var.copias >= 1 && var.copias <= 10

# Uma faixa de rede válida
condition = can(cidrnetmask(var.rede))

# Todos os itens de uma lista
condition = alltrue([for p in var.portas : p > 0 && p < 65536])
```

`can(...)` transforma “deu erro” em `false`. É o par natural do `regex`, que dá erro quando não encontra.

## Regra que olha duas variáveis

“Em produção, no mínimo duas cópias”:

```hcl copias.tf
variable "copias" {
  type    = number
  default = 1

  validation {
    condition     = var.ambiente != "producao" || var.copias >= 2
    error_message = "Em produção, use 2 cópias ou mais, para uma cobrir a outra."
  }
}
```

```text terraform plan -var="ambiente=producao"
│ Error: Invalid value for variable
│ Em produção, use 2 cópias ou mais, para uma cobrir a outra.
│ This was checked by the validation rule at copias.tf:5,3-13.
```

Isso pede a versão 1.9 ou mais nova. Antes, a regra só enxergava a própria variável.

## Uma boa mensagem

| Ruim | Boa |
| --- | --- |
| Valor inválido. | O ambiente deve ser teste, homologacao ou producao. |
| Nome fora do padrão. | Use só letras minúsculas, números e hífen, como ipe-fotos. |

Escreva para a pessoa que vai errar às seis da tarde.

> [!nao] Validar o que o provider já valida
>
> Repetir a lista de tipos de máquina da AWS é um trabalho sem fim: ela muda todo mês.

> [!atencao] Validação não consulta a nuvem
>
> Ela só olha as variáveis. Para testar algo que existe de verdade, como “esta imagem é nova o bastante?”, use uma [precondition](/conceitos/preconditions-postconditions-e-check).
