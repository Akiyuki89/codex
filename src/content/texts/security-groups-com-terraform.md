> [!definicao]
>
> Um **security group** é a lista de quem pode conversar com um recurso. O que não está na lista é recusado.

> [!analogia] A lista na porta da festa
>
> O segurança não decora rostos. Ele tem uma regra: “entra quem está com a **pulseira azul**”. Trocou o convidado? Não importa, desde que tenha a pulseira.

```animacao
pulseira-azul-terraform
```

## Três grupos em fila

O balanceador aceita o mundo. A API aceita **só o balanceador**. O banco aceita **só a API**.

```hcl main.tf
terraform {
  required_providers {
    aws = {
      source  = "hashicorp/aws"
      version = "~> 6.0"
    }
  }
}

resource "aws_vpc" "loja" {
  cidr_block = "10.0.0.0/16"
}

resource "aws_security_group" "este" {
  for_each = {
    balanceador = "Recebe os visitantes"
    api         = "Servidores da API"
    banco       = "PostgreSQL"
  }

  name        = "loja-${each.key}"
  description = each.value
  vpc_id      = aws_vpc.loja.id
}

resource "aws_vpc_security_group_ingress_rule" "mundo_no_balanceador" {
  description       = "HTTPS de qualquer lugar"
  security_group_id = aws_security_group.este["balanceador"].id
  cidr_ipv4         = "0.0.0.0/0"
  ip_protocol       = "tcp"
  from_port         = 443
  to_port           = 443
}

resource "aws_vpc_security_group_ingress_rule" "balanceador_na_api" {
  description                  = "Do balanceador para a API"
  security_group_id            = aws_security_group.este["api"].id
  referenced_security_group_id = aws_security_group.este["balanceador"].id
  ip_protocol                  = "tcp"
  from_port                    = 8080
  to_port                      = 8080
}

resource "aws_vpc_security_group_ingress_rule" "api_no_banco" {
  description                  = "Da API para o banco"
  security_group_id            = aws_security_group.este["banco"].id
  referenced_security_group_id = aws_security_group.este["api"].id
  ip_protocol                  = "tcp"
  from_port                    = 5432
  to_port                      = 5432
}

resource "aws_vpc_security_group_egress_rule" "saida" {
  for_each = toset(["balanceador", "api"])

  description       = "Saída livre"
  security_group_id = aws_security_group.este[each.key].id
  cidr_ipv4         = "0.0.0.0/0"
  ip_protocol       = "-1"
}
```

```text terraform apply
Apply complete! Resources: 9 added, 0 changed, 0 destroyed.
```

O banco não tem regra de saída, e o Terraform **tira** a saída livre que a AWS cria sozinha. É de propósito: um banco não precisa navegar.

## Por que apontar para o grupo

| Regra por | Problema |
| --- | --- |
| Endereço (`10.0.10.23/32`) | O servidor é trocado, e a regra fica velha |
| Faixa (`10.0.0.0/16`) | Qualquer coisa na rede entra |
| **Grupo** (`referenced_security_group_id`) | Só quem tem a pulseira, hoje e amanhã |

## Bloco dentro ou recurso separado?

Muitos exemplos põem `ingress { … }` dentro do `aws_security_group`. Funciona, mas **não misture** os dois jeitos no mesmo grupo: cada um apaga as regras do outro a cada `apply`. A documentação recomenda o recurso separado, que também evita o erro de [ciclo](/conceitos/erros-comuns-no-terraform).

## Os números

- `ip_protocol = "-1"` é “todos”, e dispensa as portas.
- `from_port` e `to_port` formam uma **faixa**, e não origem e destino.
- Resposta não precisa de regra: se a entrada foi aceita, a volta sai sozinha.

> [!sim] Acesso ao servidor sem porta 22
>
> O Session Manager da AWS abre um terminal sem nenhuma regra de entrada.

> [!nao] `0.0.0.0/0` no banco “só para testar de casa”
>
> Bancos abertos são achados por robôs em horas. Use o seu IP com `/32`, e apague depois.

> [!atencao] Renomear recria
>
> Mudar `name` ou `description` do grupo obriga a criar outro, e ele pode estar em uso. Com `name_prefix` e `create_before_destroy`, a troca acontece sem parada.
