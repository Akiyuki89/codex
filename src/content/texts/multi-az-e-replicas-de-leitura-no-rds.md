> [!definicao]
>
> **Multi-AZ** mantém uma segunda máquina em outra [zona](/conceitos/zonas-de-disponibilidade-na-aws), com tudo copiado na hora, para assumir se a principal cair. **Réplica de leitura** é uma cópia que atende consultas. A primeira compra **segurança**. A segunda compra **fôlego**.

> [!analogia] O livro em duas mesas
>
> A Jandira anota as encomendas em um livro. Na mesa ao lado, a Neide copia **cada linha antes** de o cliente ir embora. Se o livro molhar, o da Neide assume. Ninguém consulta o dela: está guardado. Já na parede há **cópias xerox** para quem só quer olhar. Elas atualizam um pouco depois, e vivem cheias de gente lendo.

```animacao
livro-em-duas-mesas-aws
```

## Lado a lado

| | Multi-AZ com 1 reserva | Multi-AZ com 2 reservas (cluster) | Réplica de leitura |
|---|---|---|---|
| Para que serve | sobreviver a uma queda | sobreviver e ler mais | ler mais |
| Cópia | síncrona | semissíncrona: uma das duas confirma | assíncrona |
| Dá para consultar? | não | sim, nas duas | sim |
| Assume sozinha? | sim | sim | não, você promove |
| Pode ficar em outra região? | não | não | sim |
| Quantas | 1 | 2 | até 15 |

O cluster com duas reservas existe para PostgreSQL e MySQL, e só em máquinas com disco próprio, como `db.m6gd`. Nas pequenas `t4g`, o caminho é a reserva única.

**Síncrona** quer dizer: o banco só responde "gravei" depois que a cópia também gravou. Nada se perde na troca, e cada gravação fica um pouco mais lenta. **Assíncrona**: responde logo e copia em seguida.

## Como a troca acontece

**A máquina principal parou às 15h02**

```fluxo
Percebe | o RDS nota que ela não responde
Promove | a reserva da outra zona vira principal
Aponta | o mesmo endereço passa a levar à máquina nova
Reconecta | as conexões antigas caíram; a aplicação abre outras
```

A documentação fala em **60 a 120 segundos**, mais se havia uma transação enorme em andamento. O endereço não muda, e por isso a aplicação precisa de duas coisas: **tentar de novo** quando a conexão cai, e não guardar o IP por horas. Em Java, limite a memória do DNS a 60 segundos.

Ensaie antes de precisar:

```bash derrubar de propósito, em teste
aws rds reboot-db-instance --db-instance-identifier quitanda-banco --force-failover
```

## Pedir cada uma

```bash pedir.sh
aws rds create-db-instance --db-instance-identifier quitanda-banco \
  --engine postgres --engine-version 18 --db-instance-class db.t4g.small \
  --allocated-storage 20 --storage-type gp3 --multi-az \
  --master-username dona --manage-master-user-password > /dev/null

aws rds create-db-instance-read-replica --db-instance-identifier quitanda-leitura \
  --source-db-instance-identifier quitanda-banco > /dev/null

aws rds describe-db-instances --output table --query \
  'DBInstances[].{Nome:DBInstanceIdentifier,CopiaDe:ReadReplicaSourceDBInstanceIdentifier}'
```

```text A ficha das duas
----------------------------------------
|          DescribeDBInstances         |
+-----------------+--------------------+
|     CopiaDe     |       Nome         |
+-----------------+--------------------+
|  None           |  quitanda-banco    |
|  quitanda-banco |  quitanda-leitura  |
+-----------------+--------------------+
```

A resposta vem de um [emulador](/conceitos/emular-a-aws-no-computador-com-moto-e-localstack), que cadastra e não liga banco nenhum. Repare que são **dois nomes e dois endereços**: a aplicação precisa saber qual usar em cada consulta. Com Multi-AZ há um endereço só.

Para criar réplica, as cópias automáticas do banco de origem precisam estar ligadas.

## O susto da réplica

O Rui grava um pedido na principal. A tela seguinte lista os pedidos **lendo da réplica**, e o dele não está lá. Ele clica de novo, e agora há dois.

A réplica estava meio segundo atrás. A métrica `ReplicaLag` mostra o atraso. Regras que resolvem:

- o que a própria pessoa acabou de gravar, leia na **principal**;
- relatórios, buscas e painéis, leia na réplica;
- crie um alarme para atraso acima de 30 segundos.

## Quanto custa

```text Uma máquina só
RDS PostgreSQL db.t4g.small  730 horas  US$     50,37
RDS, disco gp3                   50 GB  US$     10,95
-----------------------------------------------------
Total do mês                            US$     61,32
```

```text Com Multi-AZ
RDS PostgreSQL db.t4g.small Multi-AZ  730 horas  US$    100,01
RDS, disco gp3 Multi-AZ                   50 GB  US$     21,90
--------------------------------------------------------------
Total do mês                                     US$    121,91
```

```text Com uma réplica, sem Multi-AZ
duas máquinas  1.460 horas  US$    100,74
dois discos         100 GB  US$     21,90
-----------------------------------------
Total do mês                US$    122,64
```

Multi-AZ e réplica custam quase o mesmo, e resolvem problemas diferentes. Produção que não pode parar começa pelo Multi-AZ. Réplica entra quando a leitura aperta, e antes dela vale tentar [um cache](/conceitos/padroes-de-cache-no-elasticache).

> [!atencao] Multi-AZ não é cópia de segurança
>
> Um `DELETE` sem `WHERE` é copiado para a reserva no mesmo instante, com toda a fidelidade. Contra máquina quebrada, Multi-AZ. Contra dedo errado, [backup](/conceitos/backups-e-restauracao-no-rds).
