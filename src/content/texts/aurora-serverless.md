> [!definicao]
>
> No **Aurora Serverless**, a máquina do banco muda de tamanho **enquanto trabalha**. Você define uma faixa, e ele sobe quando o movimento aperta e desce quando passa. A medida é o **ACU**: cerca de 2 GB de memória com o processador correspondente.

> [!analogia] O fole da sanfona
>
> Uma máquina fixa é um tambor: tem sempre o mesmo tamanho. O Serverless é uma **sanfona**. Na hora cheia ela abre, no intervalo fecha. Quem marca até onde ela vai são as **presilhas** das pontas. E se ninguém tocar por um tempo, ela vai para a caixa: na próxima música, alguém precisa **tirá-la de lá** primeiro.

```animacao
fole-da-sanfona-aws
```

## Como ele cresce

- A faixa vai de **0 a 384 ACUs**, em passos de meio, conforme a versão do banco.
- Ele mede processador, memória e rede o tempo todo e cresce **sem derrubar conexão**.
- Quanto maior já está, mais rápido sobe. Partir de 0,5 para aguentar um pico enorme demora mais do que partir de 4.
- Cada máquina do conjunto, a que grava e as que leem, tem o próprio tamanho.

O disco é o [mesmo volume do Aurora](/conceitos/como-o-aurora-guarda-os-dados). E dá para misturar: uma máquina fixa que grava, com réplicas que abrem e fecham.

## Criar

```hcl serverless.tf
provider "aws" {
  region = "sa-east-1"
}

resource "aws_rds_cluster" "loja" {
  cluster_identifier          = "quitanda-loja"
  engine                      = "aurora-postgresql"
  engine_version              = "17.5"
  database_name               = "loja"
  master_username             = "dona"
  manage_master_user_password = true
  storage_encrypted           = true
  db_subnet_group_name        = "quitanda-banco"
  final_snapshot_identifier   = "quitanda-loja-fim"

  serverlessv2_scaling_configuration {
    min_capacity             = 0
    max_capacity             = 8
    seconds_until_auto_pause = 900
  }
}

resource "aws_rds_cluster_instance" "loja" {
  identifier         = "quitanda-loja-1"
  cluster_identifier = aws_rds_cluster.loja.id
  engine             = aws_rds_cluster.loja.engine
  instance_class     = "db.serverless"
}
```

O resultado:

```text saída
Success! The configuration is valid.
```

A classe `db.serverless` é o que liga o recurso. Sem ela, a faixa do cluster não serve para nada.

## O banco que dorme

Com `min_capacity = 0`, depois de um tempo sem conexão ele **pausa**: de 5 minutos (o padrão) a 1 dia. Dormindo, você paga só o disco.

Acordar leva por volta de **15 segundos**. Depois de mais de 24 horas parado, pode passar de **30**. Quem clicou primeiro espera, ou vê um erro, se a aplicação desistir antes. Ajuste o tempo limite de conexão para mais que isso.

Três coisas **impedem o sono** sem avisar:

- um [RDS Proxy](/conceitos/rds-proxy) na frente, que mantém conexão aberta;
- [replicação lógica](/conceitos/replicacao-logica) ligada;
- o painel de monitoramento que consulta o banco a cada minuto.

Ambiente de testes: mínimo zero. Loja no ar: mínimo que aguente a primeira onda.

## A conta, em três cenários

```text Testes: 4 horas por dia útil, a 1 ACU, e dorme no resto
Aurora Serverless v2  88 ACU-hora  US$     22,00
Aurora, guardar             10 GB  US$      1,90
------------------------------------------------
Total do mês                       US$     23,90
```

```text Loja: 1 ACU de base e 8 ACUs durante 2 horas por dia
Aurora Serverless v2  1.140 ACU-hora  US$    285,00
Aurora, guardar                50 GB  US$      9,50
---------------------------------------------------
Total do mês                          US$    294,50
```

```text Uso cheio: 8 ACUs o dia inteiro
Aurora Serverless v2  5.840 ACU-hora  US$  1.460,00
Aurora, guardar                50 GB  US$      9,50
---------------------------------------------------
Total do mês                          US$  1.469,50
```

```text O mesmo tamanho (16 GB), em máquina fixa
Aurora db.r7g.large  730 horas  US$    320,35
Aurora, guardar          50 GB  US$      9,50
---------------------------------------------
Total do mês                    US$    329,85
```

As duas últimas têm 16 GB de memória. Ligado sem parar, o Serverless custa mais de **quatro vezes** a máquina fixa. Ele vale pelas horas em que **não** está em 8. Em todas falta somar as operações no disco, iguais dos dois lados.

## O máximo é uma trava de orçamento

Uma consulta mal escrita não trava mais o banco: ele **cresce** para atendê-la. A lentidão vira fatura. Por isso:

1. marque o máximo pelo que você aceita pagar em um dia ruim;
2. crie um alarme para a métrica `ACUUtilization` acima de 90%;
3. olhe as [consultas lentas](/conceitos/ajustar-parametros-e-achar-consultas-lentas-no-rds) antes de subir o teto.

O máximo também define o `max_connections`. Um teto baixo demais limita as conexões.

> [!atencao] Mínimo de 0,5 para economizar em produção
>
> Com meio ACU, cerca de 1 GB de memória, os dados que o banco mantinha quentes são **jogados fora** na madrugada. Às 8h, tudo vem do disco e a loja abre lenta. Olhe quanta memória os dados mais usados ocupam, e ponha o mínimo acima disso.
