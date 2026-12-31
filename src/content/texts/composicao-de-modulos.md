> [!definicao]
>
> **Compor** é montar uma infraestrutura com vários módulos pequenos. A pasta raiz liga a saída de um à entrada do outro.

> [!analogia] As pecinhas de montar
>
> Cada peça tem pinos em cima e furos embaixo, sempre do mesmo tamanho. Por isso a roda serve no carro e no trator. Uma peça única em formato de carro **só serve para ser carro**.

```animacao
pecinhas-de-montar-terraform
```

## Três peças

```hcl modulos/rede/main.tf
variable "faixa" {
  type = string
}

resource "terraform_data" "rede" {
  input = var.faixa
}

output "id" {
  value = terraform_data.rede.id
}

output "faixa_privada" {
  value = cidrsubnet(var.faixa, 8, 10)
}
```

```hcl modulos/banco/main.tf
variable "rede_id" {
  type = string
}

variable "faixa" {
  type = string
}

resource "terraform_data" "banco" {
  input = "banco na rede ${var.faixa}"
}

output "endereco" {
  value = terraform_data.banco.output
}
```

```hcl modulos/api/main.tf
variable "rede_id" {
  type = string
}

variable "banco" {
  type = string
}

resource "terraform_data" "api" {
  input = "api ligada em ${var.banco}"
}

output "resumo" {
  value = terraform_data.api.output
}
```

A raiz conta a história:

```hcl main.tf
module "rede" {
  source = "./modulos/rede"
  faixa  = "10.0.0.0/16"
}

module "banco" {
  source  = "./modulos/banco"
  rede_id = module.rede.id
  faixa   = module.rede.faixa_privada
}

module "api" {
  source  = "./modulos/api"
  rede_id = module.rede.id
  banco   = module.banco.endereco
}

output "resumo" {
  value = module.api.resumo
}
```

```text terraform apply
  + resumo = (known after apply)
module.rede.terraform_data.rede: Creation complete after 0s
module.banco.terraform_data.banco: Creation complete after 0s
module.api.terraform_data.api: Creation complete after 0s
resumo = "api ligada em banco na rede 10.0.10.0/24"
```

A ordem saiu das ligações: rede, banco, API.

Na primeira versão deste exemplo, o `endereco` era um texto fixo, e o Terraform criou a API **antes** do banco. A ligação só vale quando o output vem de um recurso de verdade.

## Receber, e não buscar

O módulo do banco precisa da rede. Há dois jeitos:

| Jeito | O que acontece |
| --- | --- |
| **Receber** `rede_id` como variável | Serve em qualquer rede, até em uma de teste |
| **Buscar** com `data "aws_vpc"` pelo nome | Só funciona onde existir uma rede com aquele nome |

O primeiro é mais flexível e mais simples de testar.

## Raso é melhor que fundo

```ramos
Como organizar
Raiz chama rede, banco e api -> Bom: tudo à vista
Raiz chama plataforma, que chama app, que chama api -> Difícil de achar qualquer coisa
```

Com três andares, cada variável nova precisa ser repassada por todos eles. Fique em um andar, no máximo dois.

## Esperar um módulo inteiro

```hcl exemplo
module "api" {
  source     = "./modulos/api"
  depends_on = [module.permissoes]
}
```

Funciona, mas a espera é por **tudo** que há no outro módulo, e os `data` lá dentro ficam para a hora do `apply`. Passar um output é sempre melhor.

> [!nao] O módulo “ambiente completo”, com uma variável para ligar cada parte
>
> Cada time quer uma combinação diferente. Em um ano, são 80 variáveis e ninguém tem coragem de mexer.

> [!atencao] O teste da frase
>
> Descreva o módulo em uma frase sem usar “e”. “Cria a rede.” Bom. “Cria a rede e o banco e o monitoramento.” São três módulos.
