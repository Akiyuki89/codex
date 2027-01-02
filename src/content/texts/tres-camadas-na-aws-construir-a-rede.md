> [!definicao]
>
> A rede vem primeiro, porque trocar depois é caro: mudar a faixa de endereços de uma VPC em uso quase sempre significa criar outra. Aqui ela tem **três camadas em duas zonas**, seis sub-redes ao todo.

> [!analogia] Os compartimentos do navio
>
> O casco de um navio é dividido por **paredes com portas que fecham**. Bateu na pedra, entra água em um pedaço, e o navio segue. Sem as paredes, um furo pequeno afunda tudo. Sub-redes e regras são essas paredes: você as constrói **antes** do furo.

```animacao
compartimentos-do-navio-aws
```

## Os endereços

```hcl rede.tf
resource "aws_vpc" "painel" {
  cidr_block           = "10.30.0.0/16"
  enable_dns_support   = true
  enable_dns_hostnames = true
  tags                 = { Name = local.nome }
}

# camada 1: quem fala com a internet
resource "aws_subnet" "publica" {
  for_each          = local.zonas
  vpc_id            = aws_vpc.painel.id
  availability_zone = each.key
  cidr_block        = cidrsubnet("10.30.0.0/16", 8, each.value)
  tags              = { Name = "publica-${each.key}" }
}

# camada 2: o programa
resource "aws_subnet" "programa" {
  for_each          = local.zonas
  vpc_id            = aws_vpc.painel.id
  availability_zone = each.key
  cidr_block        = cidrsubnet("10.30.0.0/16", 6, each.value + 4)
  tags              = { Name = "programa-${each.key}" }
}

# camada 3: o banco
resource "aws_subnet" "banco" {
  for_each          = local.zonas
  vpc_id            = aws_vpc.painel.id
  availability_zone = each.key
  cidr_block        = cidrsubnet("10.30.0.0/16", 8, each.value + 200)
  tags              = { Name = "banco-${each.key}" }
}
```

`for_each` repete o bloco para cada zona, e `cidrsubnet` corta a faixa em pedaços sem erro de conta:

```text os seis pedaços
publica-a   10.30.0.0/24      251 endereços livres
publica-b   10.30.1.0/24      251 endereços livres
programa-a  10.30.16.0/22    1019 endereços livres
programa-b  10.30.20.0/22    1019 endereços livres
banco-a     10.30.200.0/24    251 endereços livres
banco-b     10.30.201.0/24    251 endereços livres
```

A AWS reserva cinco endereços em cada um. Os programas ganham mais espaço porque **cada tarefa do Fargate usa um endereço**, e durante uma publicação o dobro de tarefas fica no ar.

## O que torna uma sub-rede pública

Não existe um botão "pública". O que existe é a **tabela de rotas**, a placa que diz por onde sair:

```hcl rede.tf, as três placas
resource "aws_route_table" "publica" {
  vpc_id = aws_vpc.painel.id
  route {
    cidr_block = "0.0.0.0/0"
    gateway_id = aws_internet_gateway.rua.id
  }
}

resource "aws_route_table" "programa" {
  vpc_id = aws_vpc.painel.id
  route {
    cidr_block     = "0.0.0.0/0"
    nat_gateway_id = aws_nat_gateway.saida.id
  }
}

# nenhuma rota para fora
resource "aws_route_table" "banco" {
  vpc_id = aws_vpc.painel.id
}
```

| Camada | Saída | O que isso permite |
|---|---|---|
| Porta | Internet Gateway | receber e iniciar conversas |
| Programa | NAT Gateway | só iniciar; ninguém de fora começa |
| Banco | nenhuma | falar apenas com vizinhos da VPC |

## O NAT vale o preço?

O programa precisa de quatro coisas de fora: a imagem do ECR, os logs, o cofre (só na migração) e a chave pública com que confere o login. Há três jeitos de chegar a elas:

```text um NAT
NAT Gateway, ligado    730 horas  US$     67,89
NAT Gateway, tráfego       10 GB  US$      0,93
Endereço IPv4 público  730 horas  US$      3,65
-----------------------------------------------
Total do mês                      US$     72,47
```

```text quatro endpoints particulares, em duas zonas, e nenhuma saída para a internet
Interface endpoint, por AZ   5.840 horas  US$    122,64
Interface endpoint, tráfego        10 GB  US$      0,10
-------------------------------------------------------
Total do mês                              US$    122,74
```

```text tarefas na sub-rede pública, com endereço público
Endereço IPv4 público  1.460 horas  US$      7,30
-------------------------------------------------
Total do mês                        US$      7,30
```

| Jeito | Ganha | Perde |
|---|---|---|
| **Um NAT** (escolhido) | as tarefas ficam escondidas | se a zona `a` cair, a zona `b` fica sem saída |
| Endpoints | o programa nem consegue mandar dados para fora | o mais caro aqui, e a chave do login não tem endpoint: o login teria de mudar |
| Endereço público | quase de graça | uma regra errada no security group expõe o programa |

O terceiro não é proibido. Para um sistema de teste, é o que faz sentido. Para endereços de clientes, a quitanda pagou pela segunda parede.

Com mais movimento, o passo seguinte é o [NAT regional](/conceitos/nat-gateway-na-aws), que se espalha pelas zonas e tira o risco da zona única.

## O atalho de graça

```hcl rede.tf
# as imagens do ECR moram no S3: por aqui, não pagam o NAT
resource "aws_vpc_endpoint" "s3" {
  vpc_id          = aws_vpc.painel.id
  service_name    = "com.amazonaws.sa-east-1.s3"
  route_table_ids = [aws_route_table.programa.id]
}
```

As camadas das imagens do ECR ficam no S3. Por esse [endpoint](/conceitos/gateway-endpoints-na-aws), elas não pagam o NAT.

## As duas setas

```hcl portas.tf
resource "aws_security_group" "camada" {
  for_each    = toset(["balanceador", "programa", "banco"])
  name        = "painel-${each.key}"
  description = "camada ${each.key} do painel de entregas"
  vpc_id      = aws_vpc.painel.id
}

# da rua para o balcão: só HTTP (que redireciona) e HTTPS
resource "aws_vpc_security_group_ingress_rule" "rua" {
  for_each          = toset(["80", "443"])
  security_group_id = aws_security_group.camada["balanceador"].id
  cidr_ipv4         = "0.0.0.0/0"
  ip_protocol       = "tcp"
  from_port         = each.key
  to_port           = each.key
}

# de uma camada para a seguinte, e para nenhuma outra
resource "aws_vpc_security_group_ingress_rule" "seta" {
  for_each = {
    programa = { de = "balanceador", porta = 8080 }
    banco    = { de = "programa", porta = 5432 }
  }
  security_group_id            = aws_security_group.camada[each.key].id
  referenced_security_group_id = aws_security_group.camada[each.value.de].id
  ip_protocol                  = "tcp"
  from_port                    = each.value.porta
  to_port                      = each.value.porta
  description                  = "${each.value.de} para ${each.key}"
}
```

Leia o miolo em voz alta: *o programa aceita o balanceador na 8080; o banco aceita o programa na 5432*. São duas linhas, e elas são o desenho. Não existe seta do balanceador para o banco, e por isso esse caminho não existe.

A origem é o **grupo**, e não o endereço. As tarefas trocam de endereço a cada publicação, e a regra continua certa.

## Conferir antes de seguir

```bash depois do apply
aws ec2 describe-security-group-rules \
  --query 'SecurityGroupRules[?!IsEgress].[GroupId,FromPort,ReferencedGroupInfo.GroupId,CidrIpv4,Description]' \
  --output table
```

Procure `0.0.0.0/0` na quarta coluna. Ele só pode aparecer nas portas 80 e 443 do balanceador.

A seguir, [o programa](/conceitos/tres-camadas-na-aws-aplicacao-com-ecs-e-alb).

> [!atencao] Trocar a rede com gente dentro
>
> A faixa `10.30.0.0/16` não pode bater com a do escritório nem com a de outra VPC que um dia vá conversar com esta. Duas redes com os mesmos endereços **não se conectam**. Antes do primeiro `apply`, escreva em uma lista a faixa de cada rede da empresa: [planejar os endereços](/conceitos/planejar-os-enderecos-na-aws).
