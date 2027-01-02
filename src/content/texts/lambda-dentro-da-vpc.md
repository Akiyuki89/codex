> [!definicao]
>
> Uma [Lambda](/conceitos/gatilhos-da-lambda) comum roda em uma rede **da AWS**. De lá, chega à internet, ao S3 e ao DynamoDB. Não chega ao seu banco, que vive em uma sub-rede privada da sua [VPC](/conceitos/o-que-e-uma-vpc). Ligar a função à VPC abre esse caminho, e **troca** a saída para o mundo.

> [!analogia] O ramal interno
>
> O técnico trabalhava na rua e usava o celular. Ele passou a atender dentro do prédio, com um **ramal interno**. Agora fala com todas as salas, até com o cofre. Mas o ramal **não liga para fora**. Para ligar, é preciso uma telefonista (o NAT), ou um ramal direto para o fornecedor de sempre (o endpoint).

```animacao
ramal-interno-aws
```

## Precisa mesmo?

```ramos
O que a função acessa?
S3, DynamoDB, SQS, APIs da internet -> Não ponha na VPC
RDS, ElastiCache ou serviço interno -> Ponha
RDS, mas pela Data API do Aurora -> Não precisa
DynamoDB, e a regra da empresa exige VPC -> Ponha, com o endpoint do DynamoDB, que é grátis
```

"Pôr na VPC para ficar mais seguro" é engano comum. Ninguém chega à função pela rede, com ou sem VPC. Quem decide quem chama é a [permissão](/conceitos/gatilhos-da-lambda).

## Como funciona

A AWS cria uma placa de rede na sua sub-rede, chamada *Hyperplane ENI*. Ela é compartilhada por todas as cópias da função, e por outras funções com a **mesma combinação** de sub-redes e *security group*. Por isso o [cold start](/conceitos/cold-start-da-lambda) não sofre mais. A criação acontece uma vez, na configuração, e pode levar alguns minutos, com a função em `Pending`.

```arvore
vpc
├── publica-a # NAT, se houver
├── privada-a
│   ├── placa-da-lambda # sg-lambda
│   └── rds # aceita a 5432 só de sg-lambda
└── privada-b
    └── placa-da-lambda # a outra zona, para não depender de uma
```

## Em Terraform

```hcl main.tf
terraform {
  required_providers {
    aws = { source = "hashicorp/aws" }
  }
}

provider "aws" {
  region = "sa-east-1"
}

variable "vpc_id" { type = string }
variable "privadas" { type = list(string) }
variable "tabelas_de_rota" { type = list(string) }
variable "sg_do_banco" { type = string }

resource "aws_iam_role" "fechamento" {
  name = "quitanda-fechamento"
  assume_role_policy = jsonencode({
    Version = "2012-10-17"
    Statement = [{
      Effect    = "Allow"
      Principal = { Service = "lambda.amazonaws.com" }
      Action    = "sts:AssumeRole"
    }]
  })
}

resource "aws_iam_role_policy_attachment" "rede" {
  role       = aws_iam_role.fechamento.name
  policy_arn = "arn:aws:iam::aws:policy/service-role/AWSLambdaVPCAccessExecutionRole"
}

resource "aws_security_group" "lambda" {
  name   = "quitanda-fechamento"
  vpc_id = var.vpc_id
}

resource "aws_vpc_security_group_egress_rule" "para_o_banco" {
  security_group_id            = aws_security_group.lambda.id
  referenced_security_group_id = var.sg_do_banco
  ip_protocol                  = "tcp"
  from_port                    = 5432
  to_port                      = 5432
}

resource "aws_vpc_security_group_ingress_rule" "da_lambda" {
  security_group_id            = var.sg_do_banco
  referenced_security_group_id = aws_security_group.lambda.id
  ip_protocol                  = "tcp"
  from_port                    = 5432
  to_port                      = 5432
}

resource "aws_vpc_security_group_egress_rule" "https" {
  security_group_id = aws_security_group.lambda.id
  cidr_ipv4         = "0.0.0.0/0"
  ip_protocol       = "tcp"
  from_port         = 443
  to_port           = 443
}

resource "aws_vpc_endpoint" "s3" {
  vpc_id          = var.vpc_id
  service_name    = "com.amazonaws.sa-east-1.s3"
  route_table_ids = var.tabelas_de_rota
}

resource "aws_lambda_function" "fechamento" {
  function_name = "quitanda-fechamento"
  role          = aws_iam_role.fechamento.arn
  runtime       = "python3.13"
  handler       = "funcao.handler"
  filename      = "funcao.zip"
  architectures = ["arm64"]
  memory_size   = 512
  timeout       = 20

  vpc_config {
    subnet_ids         = var.privadas
    security_group_ids = [aws_security_group.lambda.id]
  }

  depends_on = [aws_iam_role_policy_attachment.rede]
}
```

```text terraform validate
Success! The configuration is valid.
```

Sem a política `AWSLambdaVPCAccessExecutionRole`, a criação falha assim:

```text
The provided execution role does not have permissions to call CreateNetworkInterface on EC2
```

## A cara da falta de saída

Não aparece "sem internet". Aparece **silêncio**. A função abre a conexão e espera até o tempo limite. Aqui imitamos isso chamando um endereço que nunca responde:

```py funcao.py
import socket

def handler(evento, contexto):
    print("vou chamar o serviço de pagamento")
    socket.create_connection(("10.255.255.1", 443))
    print("nunca chega aqui")
```

```text saída, do emulador
vou chamar o serviço de pagamento
Task timed out after 3.00 seconds
```

Três causas dão esse mesmo retrato:

| Falta | Como conferir |
| --- | --- |
| Caminho para fora | A rota `0.0.0.0/0` da sub-rede aponta para um NAT? |
| Liberação no banco | O firewall do RDS aceita o *security group* da função? |
| Saída no firewall da função | Há regra de saída para a porta? |

## Sub-rede pública não resolve

É a tentativa que mais custa tempo. Na EC2, sub-rede pública com IP público dá internet. A placa da Lambda **nunca recebe IP público**. Então, em sub-rede pública, ela continua sem saída. Use sub-rede privada com [NAT](/conceitos/nat-gateway-na-aws), ou endpoints.

## O preço do caminho

```text Um NAT em cada uma de duas zonas
NAT Gateway, ligado  1.460 horas  US$    135,78
-----------------------------------------------
Total do mês                      US$    135,78
```

```text Só o Secrets Manager, por endpoint, em duas zonas
Interface endpoint, por AZ  1.460 horas  US$     30,66
------------------------------------------------------
Total do mês                             US$     30,66
```

Preços de São Paulo em 1º de janeiro de 2027, sem o tráfego. Uma função que custa centavos pode carregar US$ 136 de rede. Antes de criar o NAT, liste com o que ela fala: S3 e DynamoDB têm [endpoint grátis](/conceitos/interface-endpoints-na-aws). Se sobra só um serviço da AWS, o endpoint dele é mais barato.

Há ainda uma divisão que elimina o problema. Uma função **dentro** lê o banco e põe o resultado em uma fila. Outra, **fora** da VPC, lê a fila e chama a internet.

> [!nao] IPv6 é uma saída sem NAT
>
> Em sub-redes com os dois protocolos, a função pode sair por IPv6 por um gateway que não cobra por hora. Só serve se o serviço do outro lado também atende por IPv6.

> [!atencao] Não esgote o banco
>
> Dentro da VPC, mil cópias da função são mil conexões. Ponha um [teto de concorrência](/conceitos/memoria-tempo-limite-e-concorrencia-na-lambda) ou um [RDS Proxy](/conceitos/rds-proxy) antes da primeira campanha.
