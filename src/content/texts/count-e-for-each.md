> [!definicao]
>
> **`count`** repete um bloco um número de vezes e dá um **número** a cada cópia. **`for_each`** repete para cada item de um mapa ou conjunto e dá um **nome** a cada cópia.

> [!analogia] Os cabides da escola
>
> Com cabides **numerados**, se o aluno 1 sai, todos andam uma casa, e o casaco da Bia vai parar no gancho do Caio. Com cabides **com nome**, o da Ana fica vazio, e ninguém mais se mexe.

```animacao
cabides-da-escola-terraform
```

## count: por número

```hcl main.tf
variable "times" {
  type    = list(string)
  default = ["ana", "bia", "caio"]
}

resource "local_file" "cracha" {
  count    = length(var.times)
  filename = "cracha-${count.index}.txt"
  content  = var.times[count.index]
}
```

```bash
terraform state list
```

```text saída
local_file.cracha[0]
local_file.cracha[1]
local_file.cracha[2]
```

Agora a **ana** sai da lista. O esperado seria apagar um crachá:

```text terraform plan -var='times=["bia","caio"]'
  # local_file.cracha[0] must be replaced
  # local_file.cracha[1] must be replaced
  # local_file.cracha[2] will be destroyed
Plan: 2 to add, 0 to change, 3 to destroy.
```

Três mexidos por causa de um. A Bia virou o número 0, o Caio virou o 1, e o 2 sumiu. Se fossem servidores ou bancos, dois deles seriam destruídos à toa.

## for_each: por nome

```hcl nomes/main.tf
variable "times" {
  type    = set(string)
  default = ["ana", "bia", "caio"]
}

resource "local_file" "cracha" {
  for_each = var.times
  filename = "cracha-${each.key}.txt"
  content  = each.key
}
```

```text terraform state list
local_file.cracha["ana"]
local_file.cracha["bia"]
local_file.cracha["caio"]
```

```text terraform plan, sem a ana
  # local_file.cracha["ana"] will be destroyed
Plan: 0 to add, 0 to change, 1 to destroy.
```

Um crachá, e só o da Ana.

## Com um mapa, cada um do seu jeito

```hcl mapa.tf exemplo
resource "aws_instance" "servidor" {
  for_each = {
    web  = "t3.small"
    fila = "t3.micro"
  }

  ami           = var.imagem
  instance_type = each.value

  tags = { Name = each.key }
}
```

`each.key` é o nome (`web`), `each.value` é o valor (`t3.small`). De fora, você lê `aws_instance.servidor["web"].id`.

## Qual usar

| Situação | Use |
| --- | --- |
| Criar ou não criar (0 ou 1) | `count` |
| Cópias idênticas, sem identidade | `count` |
| Tudo o mais | `for_each` |

## Os dois erros famosos

- **`for_each` com lista.** Ele só aceita mapa ou conjunto. Converta: `for_each = toset(var.times)`.
- **Chave desconhecida.** `for_each = toset([aws_vpc.x.id])` falha: o `id` só existe depois de criar. Use como chave um nome **seu**, e deixe o `id` no valor.

> [!nao] Trocar count por for_each sem avisar o Terraform
>
> Os endereços mudam de `[0]` para `["ana"]`, e ele quer recriar tudo. Escreva blocos [moved](/conceitos/blocos-moved-e-removed) antes.

> [!atencao] Não dá para usar os dois
>
> Um bloco aceita `count` **ou** `for_each`. Para “cada item, só em produção”, use `for_each = var.producao ? var.itens : {}`.
