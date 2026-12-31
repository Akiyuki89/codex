> [!definicao]
>
> Um **local** é um valor com nome, calculado **dentro** do projeto. Você escreve a conta uma vez e usa o resultado onde quiser.

> [!analogia] O carimbo da papelaria
>
> Em vez de escrever o endereço da loja à mão em cada nota, você manda fazer um **carimbo**. Mudou o endereço? Troca o carimbo, e todas as notas novas saem certas.

```animacao
carimbo-da-loja-terraform
```

## Sem local

```hcl repetindo
resource "aws_s3_bucket" "fotos" {
  bucket = "ipe-${var.ambiente}-fotos"
  tags   = { projeto = "ipe", ambiente = var.ambiente }
}

resource "aws_s3_bucket" "notas" {
  bucket = "ipe-${var.ambiente}-notas"
  tags   = { projeto = "ipe", ambiente = var.ambiente }
}
```

Com vinte recursos, alguém escreve `amiente` em um deles, e ninguém nota.

## Com local

```hcl main.tf
variable "ambiente" {
  type    = string
  default = "teste"
}

locals {
  prefixo = "ipe-${var.ambiente}"

  etiquetas = {
    projeto  = "ipe"
    ambiente = var.ambiente
  }
}

output "fotos" {
  value = "${local.prefixo}-fotos"
}

output "etiquetas" {
  value = merge(local.etiquetas, { dado = "publico" })
}
```

```text terraform apply
Outputs:

etiquetas = {
  "ambiente" = "teste"
  "dado" = "publico"
  "projeto" = "ipe"
}
fotos = "ipe-teste-fotos"
```

O segundo `output` parte das etiquetas comuns e **acrescenta** uma. Nada foi copiado.

## Variável ou local?

| | Variável | Local |
| --- | --- | --- |
| Quem define | Quem usa o projeto | Quem escreve o projeto |
| Pode calcular com outros valores | Não no `default` | Sim |
| Lê-se com | `var.nome` | `local.nome` |

## Um uso que rende: escolha por ambiente

```hcl tamanhos.tf
locals {
  tamanhos = {
    teste    = { memoria = 512, copias = 1 }
    producao = { memoria = 2048, copias = 3 }
  }
  tamanho = local.tamanhos[var.ambiente]
}
```

```text local.tamanho em produção
{
  "copias" = 3
  "memoria" = 2048
}
```

A tabela fica em um lugar só, fácil de comparar. O resto do código usa `local.tamanho.memoria` e não sabe que existem ambientes.

> [!sim] Dê nome ao que você precisaria explicar
>
> `local.publico_no_mundo` conta mais que `var.a && !var.b && length(var.c) > 0`.

> [!nao] Local para um valor usado uma vez só
>
> Isso obriga o leitor a pular de arquivo para descobrir um número. Escreva direto.

> [!atencao] O plural engana
>
> O bloco se chama `locals`; o uso é `local.nome`. Quem escreve `locals.nome` recebe um erro pouco claro. Quando ele aparecer, olhe primeiro a letra S.
