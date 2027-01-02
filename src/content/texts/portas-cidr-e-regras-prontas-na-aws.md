> [!definicao]
>
> Três consultas de toda semana: **quantos** endereços cabem em uma faixa, **qual porta** cada programa usa e **que regra** escrever em cada camada.

> [!analogia] O loteamento
>
> O terreno é um só. Quanto maior o número depois da barra, **menor** o lote: `/16` é o bairro, `/24` é a rua, `/28` é a casa. E em cada rua a prefeitura fica com cinco números: ninguém mora ali.

```animacao
loteamento-de-enderecos-aws
```

## Quantos cabem

```py cabem.py
import ipaddress
for p in (16, 18, 20, 22, 24, 26, 27, 28):
    r = ipaddress.ip_network(f"10.0.0.0/{p}")
    print(f"/{p}   {r.num_addresses:>6} endereços   {r.num_addresses - 5:>6} para usar   de {r[0]} a {r[-1]}")
```

```text o que sobra depois dos cinco da AWS
/16    65536 endereços    65531 para usar   de 10.0.0.0 a 10.0.255.255
/18    16384 endereços    16379 para usar   de 10.0.0.0 a 10.0.63.255
/20     4096 endereços     4091 para usar   de 10.0.0.0 a 10.0.15.255
/22     1024 endereços     1019 para usar   de 10.0.0.0 a 10.0.3.255
/24      256 endereços      251 para usar   de 10.0.0.0 a 10.0.0.255
/26       64 endereços       59 para usar   de 10.0.0.0 a 10.0.0.63
/27       32 endereços       27 para usar   de 10.0.0.0 a 10.0.0.31
/28       16 endereços       11 para usar   de 10.0.0.0 a 10.0.0.15
```

A VPC e a sub-rede vão de `/16` a `/28`.

Em uma sub-rede `10.0.1.0/24`, os cinco reservados são:

| Endereço | Para quê |
|---|---|
| `10.0.1.0` | nome da rede |
| `10.0.1.1` | o roteador da VPC |
| `10.0.1.2` | o DNS da AWS |
| `10.0.1.3` | uso futuro |
| `10.0.1.255` | fim da faixa |

## Faixas para redes privadas

| Faixa | Cuidado |
|---|---|
| `10.0.0.0/8` | a mais folgada |
| `172.16.0.0/12` | `172.17.0.0/16` é a rede padrão do Docker, e pode colidir |
| `192.168.0.0/16` | é a da internet de casa: a VPN confunde os dois |

**Duas redes que vão conversar não podem ter a mesma faixa.** Na dúvida, dê um `/16` diferente a cada VPC.

## Uma divisão que serve para começar

```arvore
10.0.0.0/16 # a VPC inteira
├── 10.0.0.0/24 # pública, zona a
├── 10.0.1.0/24 # pública, zona b
├── 10.0.2.0/24 # pública, zona c
├── 10.0.16.0/20 # aplicação, zona a
├── 10.0.32.0/20 # aplicação, zona b
├── 10.0.48.0/20 # aplicação, zona c
├── 10.0.64.0/24 # banco, zona a
├── 10.0.65.0/24 # banco, zona b
└── 10.0.66.0/24 # banco, zona c
```

A aplicação fica com a fatia grande: no Fargate e no EKS, cada cópia gasta um endereço.

```py colide.py
import ipaddress, itertools
partes = [ipaddress.ip_network(x) for x in """10.0.0.0/24 10.0.1.0/24 10.0.2.0/24 10.0.16.0/20
10.0.32.0/20 10.0.48.0/20 10.0.64.0/24 10.0.65.0/24 10.0.66.0/24""".split()]
print("dentro da VPC:", all(p.subnet_of(ipaddress.ip_network("10.0.0.0/16")) for p in partes))
print("colisões:", sum(a.overlaps(b) for a, b in itertools.combinations(partes, 2)))
print("endereços livres para crescer:", 2**16 - sum(p.num_addresses for p in partes))
```

```text conferindo a divisão
dentro da VPC: True
colisões: 0
endereços livres para crescer: 51712
```

## As portas

| Porta | Quem usa |
|---|---|
| 22 | SSH; prefira o [Session Manager](/conceitos/session-manager-no-systems-manager), sem porta aberta |
| 53 | DNS |
| 80 e 443 | sites: sem e com cadeado |
| 2049 | EFS (pasta de rede) |
| 3306 | MySQL, MariaDB e Aurora MySQL |
| 5432 | PostgreSQL e Aurora PostgreSQL |
| 1433 | SQL Server |
| 1521 | Oracle |
| 3389 | tela remota do Windows |
| 6379 | Valkey e Redis |
| 9092, 9094 e 9098 | Kafka: aberto, com TLS e com IAM |
| 27017 | DocumentDB e MongoDB |
| 1024 a 65535 | portas altas, por onde **voltam** as respostas |

## As regras de cada camada

Três grupos, cada um aceitando **só o anterior**:

```hcl main.tf
resource "aws_security_group" "camada" {
  for_each = toset(["balanceador", "api", "banco"])
  name     = "quitanda-${each.key}"
  vpc_id   = var.vpc_id
}

resource "aws_vpc_security_group_ingress_rule" "internet" {
  security_group_id = aws_security_group.camada["balanceador"].id
  cidr_ipv4         = "0.0.0.0/0"
  ip_protocol       = "tcp"
  from_port         = 443
  to_port           = 443
}

resource "aws_vpc_security_group_ingress_rule" "api" {
  security_group_id            = aws_security_group.camada["api"].id
  referenced_security_group_id = aws_security_group.camada["balanceador"].id
  ip_protocol                  = "tcp"
  from_port                    = 3000
  to_port                      = 3000
}

resource "aws_vpc_security_group_ingress_rule" "banco" {
  security_group_id            = aws_security_group.camada["banco"].id
  referenced_security_group_id = aws_security_group.camada["api"].id
  ip_protocol                  = "tcp"
  from_port                    = 5432
  to_port                      = 5432
}

resource "aws_vpc_security_group_egress_rule" "saida" {
  for_each          = toset(["balanceador", "api"])
  security_group_id = aws_security_group.camada[each.key].id
  cidr_ipv4         = "0.0.0.0/0"
  ip_protocol       = "-1"
}

variable "vpc_id" { type = string }
```

```text conferido
Success! The configuration is valid.
```

O Terraform remove a saída liberada que a AWS cria por padrão. Por isso ela aparece escrita, menos no banco, que não precisa iniciar conversa com ninguém.

## Não conectou: quem é?

```ramos
O que você viu no terminal?
Espera, espera, e desiste -> algo descarta em silêncio: security group, NACL ou rota
Recusou na hora -> chegou à máquina, e nada escuta naquela porta
Nome não encontrado -> é DNS, e não porta
Conectou, e pediu senha errada -> a rede está certa; olhe o usuário
```

> [!atencao] Liberar tudo "para testar"
>
> Abrir `0.0.0.0/0` na porta 5432 "por cinco minutos" é como bancos vazam. Robôs varrem a internet inteira, e acham em minutos. Para testar, libere o **seu** endereço, com `/32`, e apague na mesma hora. Ou use um túnel do Session Manager, sem abrir nada.
