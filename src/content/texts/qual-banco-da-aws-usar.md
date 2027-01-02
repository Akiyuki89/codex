> [!definicao]
>
> A AWS oferece mais de dez bancos de dados. Eles não são versões melhores ou piores do mesmo produto: cada um responde bem a **um tipo de pergunta**. Este artigo junta os outros deste módulo em uma decisão. A resposta curta: **comece pelo PostgreSQL** e só saia dele por um motivo que você consegue medir.

> [!analogia] Os sapatos do armário
>
> Bota de trilha, chinelo, sapato de festa, chuteira. Nenhum é "o melhor". Mas quem está de mudança e só pode levar **um par** leva o **tênis**: serve para quase tudo, sem ser perfeito em nada. Depois, se virar jogador, compra a chuteira. Ninguém compra a chuteira para **um dia, talvez**, jogar.

```animacao
sapatos-do-armario-aws
```

## A decisão

```ramos
Como são os seus dados e as suas perguntas?
Pedidos, clientes, estoque, relatórios -> PostgreSQL no RDS
O mesmo, com queda sem espera, muita leitura ou uso irregular -> Aurora
Poucas perguntas, sempre pela chave, em qualquer volume -> DynamoDB
O banco está lento de tanto ler a mesma coisa -> ElastiCache na frente dele
Já tenho um sistema em MongoDB -> DocumentDB ou Atlas
Buscar palavras, com erro de digitação -> OpenSearch
Somar anos de vendas -> Redshift, ou S3 com Athena
Caminhos entre pontos, muitos passos -> Neptune
Medidas com hora, aos milhões por dia -> Timestream for InfluxDB, ou S3
Gravar em várias regiões com SQL -> Aurora DSQL
```

## Todos em uma tabela

| Banco | Tipo | Cobra parado? | Comece por |
|---|---|---|---|
| **RDS** | relacional | sim, por hora | [criar um banco](/conceitos/criar-um-banco-gerenciado-no-rds) |
| **Aurora** | relacional, disco separado | sim; no Serverless, pode zerar | [como guarda os dados](/conceitos/como-o-aurora-guarda-os-dados) |
| **Aurora DSQL** | relacional espalhado | só o que está guardado | [Aurora DSQL](/conceitos/aurora-dsql) |
| **DynamoDB** | chave e documento | só o que está guardado | [tabelas e chaves](/conceitos/tabelas-itens-e-chaves-no-dynamodb) |
| **ElastiCache** | memória | sim | [os três motores](/conceitos/valkey-redis-oss-e-memcached-no-elasticache) |
| **MemoryDB** | memória, durável | sim | [MemoryDB](/conceitos/amazon-memorydb) |
| **DocumentDB** | documento | sim | [compatibilidade](/conceitos/compatibilidade-com-mongodb-na-aws) |
| **Neptune** | grafo | sim | [banco de grafos](/conceitos/o-que-e-um-banco-de-grafos-com-neptune) |
| **Timestream for InfluxDB** | tempo | sim | [dados de tempo](/conceitos/dados-de-tempo-timestream-e-as-opcoes-na-aws) |
| **OpenSearch** | busca | sim, na forma com servidores | [busca em texto](/conceitos/busca-em-texto-no-opensearch-service) |
| **Redshift** | análise | no Serverless, só o que está guardado | [data warehouse](/conceitos/o-que-e-um-data-warehouse-no-redshift) |

Há ainda o **Keyspaces**, para quem já usa Cassandra, e o **RDS** com Oracle, SQL Server e Db2, para quem já tem a licença ou o sistema.

## Por que o PostgreSQL primeiro

Ele faz bem o papel de vários outros, enquanto o tamanho é humano:

| Você precisa de | No PostgreSQL |
|---|---|
| documentos | colunas `jsonb`, com índice |
| busca em texto | `tsvector`, ou `pg_trgm` para erros de digitação |
| busca por semelhança | extensão `pgvector` |
| mapas | extensão PostGIS |
| caminhos de dois ou três passos | [`WITH RECURSIVE`](/conceitos/quando-usar-grafos-com-neptune) |
| séries de tempo | [partições e BRIN](/conceitos/dados-de-tempo-timestream-e-as-opcoes-na-aws) |
| fila pequena | `FOR UPDATE SKIP LOCKED` |

E há o que **só** ele dá de graça: mudar o pedido, o estoque e o pagamento em **uma transação**. Com três bancos, isso vira um projeto.

## Três tamanhos de conta

A quitanda com 300 mil gravações e 3 milhões de leituras por mês, 20 GB guardados:

```text RDS pequeno, uma zona
RDS PostgreSQL db.t4g.small  730 horas  US$     50,37
RDS, disco gp3                   20 GB  US$      4,38
-----------------------------------------------------
Total do mês                            US$     54,75
```

```text Aurora Serverless, meia unidade o mês todo
Aurora Serverless v2                       365 ACU-hora  US$     91,25
Aurora, guardar                                   20 GB  US$      3,80
Aurora, leitura e escrita em disco  3.000.000 operações  US$      0,84
----------------------------------------------------------------------
Total do mês                                             US$     95,89
```

```text DynamoDB
DynamoDB, escritas    300.000 escritas  US$      0,28
DynamoDB, leituras  3.000.000 leituras  US$      0,56
DynamoDB, guardar                20 GB  US$      7,50
-----------------------------------------------------
Total do mês                            US$      8,34
```

O DynamoDB ganha com folga **neste** uso. Com um relatório que lê tudo, todo dia, a conta muda. E ela não mostra as horas de quem precisa reaprender a modelar.

## Perguntas antes de somar mais um

1. Qual consulta está lenta **hoje**, e quanto tempo leva?
2. Falta um índice? Já olhou o [plano](/conceitos/ajustar-parametros-e-achar-consultas-lentas-no-rds)?
3. Uma máquina maior, por um mês, custa menos que a mudança?
4. Quem acorda se o banco novo cair?
5. Como os dados chegam nele, e o que acontece se **atrasarem**?

A quinta pergunta é a mais pulada. Um banco ao lado é sempre uma **cópia**. Decida qual é o dono de cada dado e leve as mudanças por [eventos](/conceitos/outbox-com-dynamodb-streams) ou [replicação pronta](/conceitos/zero-etl-do-banco-ao-warehouse-sem-pipeline-no-redshift).

## Exemplos prontos

| Sistema | Principal | Ao lado |
|---|---|---|
| Loja da quitanda | Aurora PostgreSQL | ElastiCache na vitrine |
| Chat | DynamoDB | nada |
| Agenda de salão | DynamoDB ou RDS | nada |
| Rede social | RDS ou Aurora | ElastiCache; grafo, **se** precisar |
| Painel de vendas | S3 com Athena | nada |

> [!atencao] O banco da moda no currículo
>
> "Vamos usar cinco bancos, um para cada coisa" parece maduro na reunião. Seis meses depois, são cinco senhas, cinco backups nunca testados e um cliente que aparece com dois nomes. Um banco bem cuidado ganha de cinco abandonados.
