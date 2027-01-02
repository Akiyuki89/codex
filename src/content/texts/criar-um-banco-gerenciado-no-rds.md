> [!definicao]
>
> O **Amazon RDS** entrega um banco de dados **já instalado**: PostgreSQL, MySQL, MariaDB, Oracle, SQL Server ou Db2. Você escolhe o tamanho e recebe um endereço para conectar. A máquina, o sistema, as correções e as cópias ficam por conta da AWS.

> [!analogia] A horta com caseiro
>
> A Jandira pode ter uma horta de dois jeitos. Sozinha, ela rega, aduba e vigia a cerca. Com um **caseiro**, ela só decide o que plantar e colhe. O caseiro rega, conserta a cerca e liga se algo der errado. Ele não escolhe a semente: se ela plantar errado, a colheita continua ruim.

```animacao
horta-com-caseiro-aws
```

## O que muda de mãos

| Tarefa | Banco no seu servidor | RDS |
|---|---|---|
| Instalar e corrigir o sistema | você | AWS |
| Cópia de segurança diária | você | AWS, no horário que você marcar |
| Trocar a máquina que quebrou | você | AWS |
| Tabelas, índices e consultas | você | **você** |
| Quem pode entrar | você | **você** |

Em troca, você perde o acesso à máquina. Não há SSH, nem superusuário de verdade: o administrador do RDS tem quase tudo, menos o que mexe no sistema operacional.

## Três decisões antes de criar

1. **Rede**: o banco mora em [sub-redes privadas](/conceitos/sub-redes-publicas-e-privadas-na-aws) de pelo menos duas zonas. Esse conjunto se chama *DB subnet group*.
2. **Porta**: só quem tem o crachá da aplicação alcança a 5432. O "crachá" é o [security group](/conceitos/security-groups-e-network-acls-na-aws) dela.
3. **Senha**: quem cria e troca é o Secrets Manager.

```hcl banco.tf
provider "aws" {
  region = "sa-east-1"
}

variable "vpc_id" { type = string }
variable "sub_redes_privadas" { type = list(string) }
variable "sg_da_aplicacao" { type = string }

resource "aws_db_subnet_group" "banco" {
  name       = "quitanda-banco"
  subnet_ids = var.sub_redes_privadas
}

resource "aws_security_group" "banco" {
  name   = "quitanda-banco"
  vpc_id = var.vpc_id

  ingress {
    description     = "so a aplicacao"
    from_port       = 5432
    to_port         = 5432
    protocol        = "tcp"
    security_groups = [var.sg_da_aplicacao]
  }
}

resource "aws_db_instance" "quitanda" {
  identifier     = "quitanda-banco"
  engine         = "postgres"
  engine_version = "18"
  instance_class = "db.t4g.micro"

  allocated_storage     = 20
  max_allocated_storage = 100
  storage_type          = "gp3"
  storage_encrypted     = true

  db_name                     = "quitanda"
  username                    = "dona"
  manage_master_user_password = true

  db_subnet_group_name   = aws_db_subnet_group.banco.name
  vpc_security_group_ids = [aws_security_group.banco.id]
  publicly_accessible    = false

  backup_retention_period   = 7
  deletion_protection       = true
  final_snapshot_identifier = "quitanda-banco-fim"
}

output "endereco" { value = aws_db_instance.quitanda.address }
```

O resultado:

```text saída
Success! The configuration is valid.
```

Quatro linhas merecem atenção:

- `engine_version = "18"` pede a versão 18 e aceita as correções dela. Você não fica preso a um número que envelhece.
- `max_allocated_storage` deixa o disco crescer sozinho até 100 GB. **Ele nunca encolhe.**
- `storage_encrypted` só pode ser ligado na criação. Depois, o caminho é copiar e recriar.
- `deletion_protection` recusa o "apagar" até alguém desligar a trava.

Sem Terraform, o pedido equivalente é `aws rds create-db-instance`. Leva alguns minutos até o estado virar `available`.

## Conectar

O endereço tem este formato: `quitanda-banco.abc123.sa-east-1.rds.amazonaws.com`. A senha está no [Secrets Manager](/conceitos/aws-secrets-manager), e a aplicação busca lá:

```bash da sua máquina, passando por uma instância da rede
aws ssm start-session --target i-0abc --document-name AWS-StartPortForwardingSessionToRemoteHost \
  --parameters host=quitanda-banco.abc123.sa-east-1.rds.amazonaws.com,portNumber=5432,localPortNumber=5432

psql "host=localhost port=5432 dbname=quitanda user=dona sslmode=require"
```

O primeiro comando abre um túnel pelo [Session Manager](/conceitos/session-manager-no-systems-manager), sem porta aberta na internet. Da versão 15 em diante, o RDS para PostgreSQL já **recusa** conexão sem criptografia. Este bloco é para a sua conta.

## Quanto custa

```text Um banco pequeno, ligado o mês inteiro
RDS PostgreSQL db.t4g.micro  730 horas  US$     24,82
RDS, disco gp3                   20 GB  US$      4,38
-----------------------------------------------------
Total do mês                            US$     29,20
```

São Paulo, preços de 1º de janeiro de 2027. O banco cobra por hora **ligado**, com ou sem consulta. Dá para parar nos testes, mas o disco continua cobrando, e depois de **7 dias** parado o RDS o liga de novo sozinho.

## Não conecta. E agora?

```ramos
O que aparece na tela?
Fica tentando e dá timeout -> O security group não deixa, ou você está fora da rede
"no pg_hba.conf entry … no encryption" -> Faltou ligar a criptografia: use sslmode=require
"password authentication failed" -> A senha foi trocada; leia de novo no Secrets Manager
```

> [!atencao] "Vou deixar público só para testar"
>
> `publicly_accessible = true` com a porta aberta para `0.0.0.0/0` põe o banco na internet. Robôs varrem a porta 5432 o dia todo e tentam senhas comuns. Use o túnel: leva um minuto a mais e não vira notícia.
