> [!definicao]
>
> Nenhum sistema nasce para um milhão de pessoas. Ele **cresce em fases**, e cada uma tem um sinal claro de que chegou a hora. Esta página mostra a quitanda nas cinco, com a conta de cada uma.

> [!analogia] Da banca ao galpão
>
> A Jandira começou com **uma banca**. Quando a fila passou de dez pessoas, pôs uma ajudante. Quando as caixas não cabiam, alugou um quartinho. O galpão veio anos depois. Se tivesse alugado o galpão no primeiro dia, teria fechado **antes de vender a centésima cesta**.

```animacao
da-banca-ao-galpao-aws
```

## Fase 1: uma máquina (até uns mil clientes)

Programa e banco no mesmo servidor, com cópia de segurança de verdade. O projeto é [um servidor só, bem feito](/conceitos/crescer-na-aws-um-servidor-so-bem-feito).

```text Fase 1
EC2 t4g.small          730 horas  US$     19,56
Disco EBS gp3              30 GB  US$      4,56
Snapshot do EBS            15 GB  US$      1,02
Endereço IPv4 público  730 horas  US$      3,65
-----------------------------------------------
Total do mês                      US$     28,79
```

**Gatilho para sair**: a máquina passa de 70% todo dia, ou parar por uma hora começa a doer.

## Fase 2: banco separado (milhares)

O banco vai para o RDS, com cópia automática. O programa vira contêiner, em duas zonas, atrás de um balanceador.

```text Fase 2
Fargate, CPU (ARM)                    365 vCPU-hora  US$     20,33
Fargate, memória (ARM)                  730 GB-hora  US$      4,47
Application Load Balancer, ligado         730 horas  US$     24,82
RDS PostgreSQL db.t4g.micro Multi-AZ      730 horas  US$     50,37
RDS, disco gp3 Multi-AZ                       20 GB  US$      8,76
IPv4 públicos                           2.920 horas  US$     14,60
------------------------------------------------------------------
Total do mês                                         US$    123,35
```

**Gatilho**: a mesma consulta se repete milhares de vezes, e o banco fica acima de 60%.

## Fase 3: cache, borda e fila (dezenas de milhares)

Três peças tiram peso do banco: [CloudFront](/conceitos/amazon-cloudfront) na frente, [Valkey](/conceitos/padroes-de-cache-no-elasticache) no meio e [SQS](/conceitos/filas-standard-e-fifo-no-sqs) para tudo que pode esperar. É o tamanho do projeto [front e back no ECS](/conceitos/web-no-ecs-o-caso).

```text Fase 3
Fargate, CPU (ARM)                     1.825 vCPU-hora  US$    101,65
Fargate, memória (ARM)                   3.650 GB-hora  US$     22,34
Application Load Balancer, ligado            730 horas  US$     24,82
RDS PostgreSQL db.t4g.medium Multi-AZ        730 horas  US$    200,75
RDS, disco gp3 Multi-AZ                         100 GB  US$     43,80
ElastiCache Valkey cache.t4g.micro         1.460 horas  US$     35,04
NAT Gateway, ligado                          730 horas  US$     67,89
NAT Gateway, tráfego                            100 GB  US$      9,30
CloudWatch Logs, receber                         30 GB  US$     27,00
---------------------------------------------------------------------
Total do mês                                            US$    532,59
```

**Gatilho**: as escritas chegam ao limite, ou times diferentes se atropelam no mesmo código.

## Fase 4: dividir (centenas de milhares)

Leituras vão para réplicas ou para o [Aurora](/conceitos/como-o-aurora-guarda-os-dados). Partes com ritmo próprio, como pagamento e avisos, viram serviços com banco próprio. Relatório sai do banco e vai para um [data lake](/conceitos/vendas-na-aws-o-caso). Surgem [contas separadas](/conceitos/varias-contas-por-que-separar-na-aws) por ambiente.

**Gatilho**: uma região parada custa mais que manter a segunda.

## Fase 5: mais de uma região (milhões)

Dados copiados entre regiões e tráfego dividido. É o projeto [sistema em duas regiões](/conceitos/duas-regioes-na-aws-o-caso). Poucas empresas chegam aqui por necessidade, e muitas chegam por vaidade.

## O gatilho em uma tabela

| Sinal medido | Faça antes | Só depois |
|---|---|---|
| Banco acima de 60% | achar a [consulta lenta](/conceitos/ajustar-parametros-e-achar-consultas-lentas-no-rds) | máquina maior, cache, réplica |
| Página lenta para quem está longe | CloudFront | outra região |
| Clique demora porque gera PDF | fila | máquina maior |
| Programa no limite | mais cópias iguais | dividir em serviços |
| Publicar dá medo | testes e volta automática | microsserviços |

A coluna do meio custa horas. A da direita custa meses.

> [!atencao] Construir a fase 4 na fase 1
>
> "Vamos fazer certo desde o começo" costuma virar seis meses de infraestrutura para um produto que ninguém pediu. Faça a fase em que você está, e deixe **duas portas abertas**: banco separável (sem escrever arquivos no disco do servidor) e tudo descrito em código.
