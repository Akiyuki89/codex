> [!definicao]
>
> Um **data source** é uma **consulta**: o Terraform lê informações de algo que já existe e as entrega ao seu código. Ele não cria, não muda e não apaga.

> [!analogia] O catálogo da biblioteca
>
> Você procura o livro no catálogo para saber **em que estante** ele está. Consultar o catálogo não compra o livro, nem muda a estante. Se o livro não existe, a consulta avisa.

```animacao
catalogo-da-biblioteca-terraform
```

## Um exemplo

Outro time criou a rede, com a etiqueta `Name = principal`. Você precisa do identificador dela:

```hcl main.tf
terraform {
  required_providers {
    aws = {
      source  = "hashicorp/aws"
      version = "~> 6.0"
    }
  }
}

data "aws_vpc" "principal" {
  tags = {
    Name = "principal"
  }
}

resource "aws_security_group" "site" {
  name   = "site"
  vpc_id = data.aws_vpc.principal.id
}
```

O endereço começa com `data.`: `data.aws_vpc.principal.id`.

```text terraform plan
data.aws_vpc.principal: Reading...
data.aws_vpc.principal: Read complete after 0s [id=vpc-0a1b2c3d4e5f67890]
      + vpc_id                 = "vpc-0a1b2c3d4e5f67890"
Plan: 1 to add, 0 to change, 0 to destroy.
```

`1 to add`: só o grupo de segurança. A rede foi **lida**, e não entra na conta. (Troquei o identificador por um de exemplo.)

## Usos do dia a dia

```hcl consultas comuns
# Em que conta e região estou?
data "aws_caller_identity" "atual" {}
data "aws_region" "atual" {}

# A imagem mais nova do Ubuntu 24.04
data "aws_ami" "ubuntu" {
  most_recent = true
  owners      = ["099720109477"]

  filter {
    name   = "name"
    values = ["ubuntu/images/hvm-ssd-gp3/ubuntu-noble-24.04-amd64-server-*"]
  }
}
```

O último tem uma armadilha: “mais nova” muda com o tempo. Um dia, sai imagem nova, e o plano quer **trocar o servidor**. Em produção, anote a imagem em uma variável e troque de propósito.

## Quando não acha

Um erro de digitação na etiqueta:

```text Name = "pricipal"
│ Error: no matching EC2 VPC found
│ 
│   with data.aws_vpc.principal,
│   on main.tf line 10, in data "aws_vpc" "principal":
│   10: data "aws_vpc" "principal" {
│ 
╵
```

Encontrar **duas** também dá erro. A consulta precisa ser certeira.

## resource, data ou variável?

```ramos
Preciso de uma informação
Eu crio e cuido -> resource
Já existe, e outro cuida -> data
É uma decisão de quem usa -> variable
Veio de outro projeto meu -> output daquele projeto
```

> [!nao] Usar data para algo do mesmo projeto
>
> Você já tem o recurso: leia `aws_vpc.principal.id` direto. A consulta pode rodar antes de ele existir.

> [!atencao] Consulta também precisa de permissão
>
> O robô que roda o plano tem de poder **ler** aquilo. Se o erro for de acesso negado, falta permissão de leitura, e não de criação.
