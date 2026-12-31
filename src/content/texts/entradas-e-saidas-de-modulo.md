> [!definicao]
>
> As **entradas** (variáveis) e as **saídas** (outputs) formam o contrato do módulo. Quem usa só precisa ler isso.

> [!analogia] O guichê do cartório
>
> De um lado do vidro, um formulário com campos **obrigatórios** e **opcionais**. Preencheu errado, volta na hora. Do outro lado, sai um papel com o número do protocolo. Ninguém entra atrás do balcão.

```animacao
guiche-do-cartorio-terraform
```

## Um bom formulário

```hcl modulos/servico/main.tf
variable "nome" {
  type        = string
  description = "Nome do serviço, em minúsculas."

  validation {
    condition     = can(regex("^[a-z][a-z0-9-]{2,20}$", var.nome))
    error_message = "Use de 3 a 21 letras minúsculas, números ou hífen."
  }
}

variable "maquina" {
  type = object({
    memoria = optional(number, 512)
    cpu     = optional(number, 256)
    copias  = optional(number, 2)
  })
  default     = {}
  description = "Tamanho e quantidade. Tudo opcional."
}

resource "terraform_data" "servico" {
  input = {
    nome   = var.nome
    resumo = "${var.maquina.copias}x ${var.maquina.memoria} MB"
  }
}

output "id" {
  description = "Identificador do serviço."
  value       = terraform_data.servico.id
}

output "resumo" {
  description = "O que ficou configurado."
  value       = terraform_data.servico.output.resumo
}
```

Quem chama preenche só o que importa:

```hcl main.tf
module "api" {
  source = "./modulos/servico"

  nome    = "api"
  maquina = { memoria = 1024 }
}

module "fila" {
  source = "./modulos/servico"
  nome   = "fila"
}

output "resumos" {
  value = {
    api  = module.api.resumo
    fila = module.fila.resumo
  }
}
```

```text terraform apply
Outputs:
resumos = {
  "api" = "2x 1024 MB"
  "fila" = "2x 512 MB"
}
```

A API pediu memória e ganhou o resto. A fila não pediu nada.

## Errou? Volta na hora

```text terraform plan, com nome = "API Nova"
│ Error: Invalid value for variable
│     │ var.nome is "API Nova"
│ Use de 3 a 21 letras minúsculas, números ou hífen.
```

## Boas escolhas

| Faça | Por quê |
| --- | --- |
| `description` em tudo | Vira a documentação |
| Padrão **seguro** | `publico = false`: abrir é decisão de quem pede |
| Objeto com `optional` | Uma variável no lugar de seis |
| Nome pelo sentido | `copias`, e não `desired_count_override` |

## O que devolver

Devolva **identificadores**: o `id`, o `arn`, o endereço. Com eles, quem chama liga outras peças.

Devolver o recurso inteiro (`value = aws_db_instance.este`) parece prático. Mas expõe até o que é secreto, e qualquer mudança interna quebra quem usa.

> [!sim] Escreva a chamada antes do módulo
>
> Imagine o bloco `module` que você gostaria de escrever. Depois faça o módulo caber nele.

> [!nao] Acrescentar uma variável sem padrão em um módulo já em uso
>
> Todos os projetos que o chamam param de funcionar. Dê um `default`, ou trate como [versão nova](/conceitos/versionar-modulos-terraform).

> [!atencao] `null` conta como valor
>
> Quem passa `memoria = null` em uma variável comum anula o padrão. Com `nullable = false`, o `null` passa a significar “use o padrão”.
