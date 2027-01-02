> [!definicao]
>
> A **hospedagem comum** dá uma pasta, um banco MySQL, caixas de e-mail e um painel. Na AWS nada disso vem junto: cada peça é um serviço. Este roteiro leva um site PHP de um lado ao outro, com o antigo no ar até o fim.

> [!analogia] Da república para a casa própria
>
> Na república, a faxina, a internet e a conta de luz vinham no aluguel. Na casa própria, há espaço e ninguém manda no horário do banho. Mas no primeiro mês o lixo não sai sozinho, e a lâmpada queimada é **sua**. Quem muda sem saber disso passa o primeiro fim de semana no escuro.

```animacao
republica-e-casa-aws
```

## Vale a pena?

```ramos
Por que sair da hospedagem?
Só para pagar menos -> Não. Dificilmente a AWS sai abaixo de R$ 40 por mês
O site cai em dia de promoção -> Sim, ou antes disso, ponha a CloudFront na frente
Preciso de um programa que a hospedagem não deixa instalar -> Sim. Comece pelo Lightsail
Quero aprender AWS -> Sim, com um site que possa cair
O cliente exige backup, registro e acesso controlado -> Sim
```

## Para qual lugar

| | [Lightsail](/conceitos/amazon-lightsail) | EC2 com RDS |
| --- | --- | --- |
| Parecido com | Um servidor alugado, preço fixo | Peças soltas |
| Trabalho de montar | Pouco | Médio |
| Banco | No mesmo servidor | Gerenciado, com backup |
| Crescer | Até certo ponto | Sem teto prático |

Para um site só, o Lightsail é o passo natural. O roteiro abaixo serve para os dois; muda só onde os arquivos chegam.

## Passo 1: o inventário da hospedagem

Entre no painel e anote: versão do PHP e extensões, tarefas agendadas, caixas de e-mail, registros de DNS **todos**, tamanho dos arquivos e do banco. Baixe os arquivos e procure o que ficou amarrado ao servidor antigo. Um site de exemplo:

```bash
grep -rnE 'localhost|/home/|mail\(' site --include='*.php'
```

```text saída
site/config.php:2:$db = new mysqli("localhost", "quita_user", "senha123", "quita_loja");
site/config.php:3:$raiz = "/home/quitanda/public_html";
site/pedido.php:2:mail("jandira@example.com", "Pedido", $texto);
site/pedido.php:3:include "/home/quitanda/public_html/topo.php";
```

Cada linha é uma mudança a fazer:

- `localhost` vira o endereço do banco novo, lido de uma **variável**, e não do código;
- a senha no arquivo sai dali, e é **trocada**;
- caminhos com `/home/…` viram relativos (`__DIR__`);
- `mail()` não funciona no EC2. Servidor novo não entrega e-mail direto: use o Amazon SES ou o SMTP do provedor atual.

## Passo 2: o servidor

A parte de rede e acesso, conferida com `terraform validate`:

```hcl servidor.tf
terraform {
  required_providers {
    aws = { source = "hashicorp/aws", version = "~> 6.0" }
  }
}
provider "aws" {
  region = "sa-east-1"
}
data "aws_ssm_parameter" "linux" { # a imagem mais nova do Amazon Linux 2023, para Arm
  name = "/aws/service/ami-amazon-linux-latest/al2023-ami-kernel-default-arm64"
}
variable "sub_rede" { type = string }
variable "vpc" { type = string }
variable "perfil" { type = string } # papel com AmazonSSMManagedInstanceCore

resource "aws_security_group" "site" {
  name_prefix = "quitanda-site-"
  vpc_id      = var.vpc
  dynamic "ingress" {
    for_each = [80, 443] # sem porta 22: o acesso é pelo Session Manager
    content {
      from_port   = ingress.value
      to_port     = ingress.value
      protocol    = "tcp"
      cidr_blocks = ["0.0.0.0/0"]
    }
  }
  egress {
    from_port   = 0
    to_port     = 0
    protocol    = "-1"
    cidr_blocks = ["0.0.0.0/0"]
  }
}

resource "aws_instance" "site" {
  ami                    = data.aws_ssm_parameter.linux.value
  instance_type          = "t4g.small"
  subnet_id              = var.sub_rede
  vpc_security_group_ids = [aws_security_group.site.id]
  iam_instance_profile   = var.perfil
  metadata_options { http_tokens = "required" }
  root_block_device {
    volume_size = 30
    volume_type = "gp3"
    encrypted   = true
  }
  associate_public_ip_address = true # para o dnf ter internet na primeira partida
  user_data                   = <<-SH
    #!/bin/bash
    dnf install -y nginx php-fpm php-mysqlnd php-mbstring php-gd mariadb105
    systemctl enable --now nginx php-fpm
  SH
  tags = { Name = "quitanda-site" }
}

resource "aws_eip" "site" { instance = aws_instance.site.id }
```

O resultado:

```text saída
Success! The configuration is valid.
```

## Passo 3: levar arquivos e banco

```bash
# na hospedagem (por SSH) ou pelo painel
tar -czf site.tgz public_html
mysqldump --single-transaction --default-character-set=utf8mb4 -u quita_user -p quita_loja | gzip > banco.sql.gz

# no servidor novo
tar -xzf site.tgz -C /var/www
zcat banco.sql.gz | mysql -h endereco-do-banco -u admin -p quita_loja
```

Use um bucket como ponto de passagem, com um link temporário. O `--single-transaction` tira uma foto coerente sem travar o site.

## Passo 4: testar sem mexer no domínio

No **seu** computador, uma linha no arquivo `hosts` faz só você ver o site novo:

```text
203.0.113.10  quitanda.com.br www.quitanda.com.br
```

Navegue, faça um pedido, envie um formulário. Apague a linha depois: ela vai enganar você daqui a um mês.

## Passo 5: a virada

**Num horário calmo**

```fluxo
Dois dias antes | TTL do DNS para 300
Site antigo em manutenção | ninguém grava
Novo mysqldump e nova carga | os pedidos dos últimos dias
Trocar o registro A do domínio | e **nada** nos registros MX e TXT
Emitir o certificado HTTPS no servidor | com o Certbot, assim que o nome apontar
Conferir, e manter a hospedagem por mais 30 dias
```

A parte em que mais gente tropeça é o **e-mail**. Se você trocar os servidores de DNS pelo [Route 53](/conceitos/amazon-route-53), copie antes os registros `MX`, `SPF`, `DKIM` e `DMARC`. Se as caixas moram na hospedagem, cancelar o plano apaga as mensagens. Mude-as primeiro para um serviço de e-mail.

## Quanto custa

Um servidor com o banco junto, em São Paulo, em 1º de janeiro de 2027:

```text Conta do mês
EC2 t4g.small          730 horas  US$     19,56
Disco EBS gp3              30 GB  US$      4,56
Snapshot do EBS            20 GB  US$      1,36
Endereço IPv4 público  730 horas  US$      3,65
-----------------------------------------------
Total do mês                      US$     29,13
```

Com o banco separado, some ao menos o RDS menor:

```text Conta do mês
RDS PostgreSQL db.t4g.micro  730 horas  US$     24,82
RDS, disco gp3                   20 GB  US$      4,38
-----------------------------------------------------
Total do mês                            US$     29,20
```

Impostos entram por cima.

## O que agora é com você

| A hospedagem fazia | Agora |
| --- | --- |
| Atualizar o sistema | `dnf upgrade` agendado, ou o Patch Manager |
| Backup | Snapshots diários, e uma cópia do banco no S3 |
| Renovar o certificado | Certbot, com aviso se falhar |
| Avisar que caiu | Um alarme no CloudWatch |
| Atender o telefone | Plano de suporte, ou você |

> [!nao] Uma pausa no meio do caminho
>
> Antes de sair, experimente pôr a [CloudFront](/conceitos/amazon-cloudfront) na frente da hospedagem atual. Muitas quedas por excesso de acesso somem, por quase nada, e a mudança deixa de ser urgente.

> [!atencao] O segundo mês
>
> No primeiro, todo mundo cuida. O problema chega no quinto: disco cheio de registro, PHP sem atualização, backup que nunca foi restaurado. Marque na agenda, todo mês, uma hora para isso. Se ninguém vai fazer, um serviço mais gerenciado é a escolha certa.
