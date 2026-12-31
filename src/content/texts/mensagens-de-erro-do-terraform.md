> [!definicao]
>
> Uma mensagem de erro do Terraform tem sempre as mesmas partes: **o quê**, **onde**, **com qual valor** e **por quê**.

> [!analogia] O painel do carro
>
> Uma luz vermelha assusta. Mas ela tem um **desenho** que diz qual é: óleo, bateria, porta aberta. Quem conhece os desenhos fecha a porta e segue viagem.

```animacao
luz-no-painel-terraform
```

## As quatro partes

```hcl main.tf
variable "portas" {
  type    = list(number)
  default = [80, 443]
}

resource "terraform_data" "porta" {
  for_each = var.portas
  input    = each.value
}
```

```text terraform validate
╷
│ Error: Invalid for_each argument
│ 
│   on main.tf line 7, in resource "terraform_data" "porta":
│    7:   for_each = var.portas
│     ├────────────────
│     │ var.portas is a list of number
│ 
│ The given "for_each" argument value is unsuitable: the "for_each" argument
│ must be a map, or set of strings, and you have provided a value of type
│ list of number.
╵
```

| Parte | Aqui |
| --- | --- |
| **O quê** | `Invalid for_each argument` |
| **Onde** | `main.tf line 7`, dentro do recurso `porta` |
| **Com qual valor** | `var.portas` é uma lista de números |
| **Por quê** | “deve ser um mapa ou um conjunto de textos” |

A última frase já é a solução: `for_each = toset([for p in var.portas : tostring(p)])`.

## Quem está falando?

```ramos
De onde veio o erro?
Antes de qualquer Creating, com arquivo e linha -> Do Terraform: o código
Começa com "creating" ou "reading" e tem um código HTTP -> Da nuvem
Cita registry, plugin ou lock -> Da instalação
Cita state ou lock info -> Do estado
```

Um erro **da nuvem** tem outra cara:

```text exemplo de erro da AWS
Error: creating S3 Bucket (fotos): operation error S3: CreateBucket,
https response error StatusCode: 409, RequestID: 7A1B…,
BucketAlreadyExists
```

Leia de trás para a frente: `BucketAlreadyExists`, código `409`, na ação `CreateBucket`. O texto do meio é endereço.

| Código | Costuma ser |
| --- | --- |
| 400 | Um valor que a nuvem não aceita |
| 401 ou `ExpiredToken` | O login venceu |
| 403 ou `AccessDenied` | Falta permissão. A mensagem diz qual |
| 409 | Já existe, ou está em uso |
| 429 ou `Throttling` | Pedidos demais. Diminua o `-parallelism` |

## A ordem para resolver

**Com calma**

```fluxo
Suba até o PRIMEIRO erro; os outros podem ser consequência
Leia a linha do arquivo
Leia o valor que ele mostra
Teste a expressão no terraform console
Só então pesquise a mensagem
```

Ao pesquisar, tire os **seus** nomes da frase. `Invalid for_each argument` acha respostas; `terraform_data.porta` não acha.

> [!sim] `terraform validate` no lugar do `plan`
>
> Para erros de código, ele responde em um segundo, sem falar com a nuvem.

> [!nao] Copiar a primeira resposta da internet que manda usar `-lock=false` ou apagar o `.terraform`
>
> Às vezes funciona. E às vezes esconde o problema de verdade.

> [!atencao] Avisos também falam
>
> `Warning: Argument is deprecated` não para nada hoje. Na próxima versão grande do provider, vira erro. Resolva enquanto é amarelo.
