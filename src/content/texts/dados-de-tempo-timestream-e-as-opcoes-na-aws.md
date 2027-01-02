> [!definicao]
>
> **Dados de tempo** são medidas com hora marcada: a temperatura da geladeira a cada dois minutos, o preço da uva a cada dia. Eles chegam **em ordem**, quase nunca mudam, e os antigos interessam **resumidos**. Há bancos feitos só para isso. Na AWS, o nome é **Timestream**, e ele mudou bastante.

> [!analogia] O rolo do termômetro
>
> Na câmara fria antiga, uma agulha desenha a temperatura num **rolo de papel** que não para. Ninguém apaga um trecho do meio. Quando alguém pergunta, é sempre sobre um **pedaço** do rolo: "ontem à tarde". E o rolo do ano passado não precisa ficar na parede: guarda-se só a **média** de cada dia.

```animacao
rolo-do-termometro-aws
```

## O que aconteceu com o Timestream

São dois produtos com o mesmo sobrenome:

| | Timestream for LiveAnalytics | Timestream for InfluxDB |
|---|---|---|
| O que é | o original, sem servidor, com SQL | o InfluxDB, um banco aberto, cuidado pela AWS |
| Cliente novo pode usar? | **não**, desde 20 de junho de 2025 | sim |
| Você escolhe máquina? | não | sim |
| Cobra | pelo uso | por hora, mais o disco |

Muito tutorial na internet ainda ensina o primeiro. Se a sua conta não o usava, a criação é recusada. Quem já usava continua, e a própria AWS indica alternativas.

O InfluxDB tem duas gerações no serviço, a **2** e a **3**. São quase bancos diferentes: a 3 guarda em arquivos Parquet e entende SQL. Comece pela 3.

## Até onde vai um PostgreSQL

Três geladeiras, uma leitura a cada dois minutos, quarenta e dois dias. A tabela é dividida **por mês**, e o índice é o **BRIN**:

```sql leituras.sql
CREATE TABLE leituras (
  quando    timestamptz  NOT NULL,
  geladeira int          NOT NULL,
  graus     numeric(4,1) NOT NULL
) PARTITION BY RANGE (quando);

CREATE TABLE leituras_2026_11 PARTITION OF leituras
  FOR VALUES FROM ('2026-11-01') TO ('2026-12-01');
CREATE TABLE leituras_2026_12 PARTITION OF leituras
  FOR VALUES FROM ('2026-12-01') TO ('2027-01-01');

CREATE INDEX leituras_brin ON leituras USING brin (quando) WITH (pages_per_range = 16);
```

A pergunta típica, com a média e a máxima por hora:

```sql porhora.sql
SELECT to_char(date_bin('1 hour', quando, '2026-01-01'), 'DD/MM HH24"h"') AS hora,
       round(avg(graus), 1) AS media, max(graus) AS maxima, count(*) AS leituras
FROM leituras
WHERE geladeira = 2 AND quando >= '2026-12-28 12:00' AND quando < '2026-12-28 19:00'
GROUP BY 1 ORDER BY 1;
```

O resultado:

```text saída
   hora    | media | maxima | leituras 
-----------+-------+--------+----------
 28/12 12h |   4.5 |    5.1 |       30
 28/12 13h |   4.2 |    4.8 |       30
 28/12 14h |  10.0 |   10.5 |       30
 28/12 15h |   9.8 |   10.2 |       30
 28/12 16h |   9.5 |   10.0 |       30
 28/12 17h |   3.5 |    3.9 |       30
 28/12 18h |   3.5 |    3.9 |       30
```

Alguém deixou a porta aberta das 14h às 17h. `date_bin` arredonda cada leitura para o começo da hora, e por isso o agrupamento funciona.

Agora, o tamanho dos dois tipos de índice sobre as mesmas linhas de dezembro:

```text tabela, índice comum (btree) e índice brin
tabela  3416 kB
btree   1088 kB
brin    24 kB
```

O BRIN só anota "nestas páginas, as horas vão de tal a tal". Ele serve porque as leituras entram **em ordem**. Se entrassem embaralhadas, não ajudaria.

E apagar novembro não é um `DELETE` de milhares de linhas: é jogar fora uma parte inteira.

```sql
DROP TABLE leituras_2026_11;
```

Mais em [particionamento de tabelas](/conceitos/particionamento-de-tabelas).

## As opções na AWS

| Opção | Boa quando | Cuidado |
|---|---|---|
| [RDS](/conceitos/criar-um-banco-gerenciado-no-rds) ou Aurora com partições | até dezenas de milhões de linhas, e você cruza com outros dados | criar as partições do próximo mês |
| [DynamoDB com TTL](/conceitos/streams-e-ttl-no-dynamodb) | "as últimas leituras **deste** aparelho" | não soma nem agrupa |
| [S3](/conceitos/o-primeiro-arquivo-no-s3) e [Athena](/conceitos/particoes-parquet-e-custo-no-athena) | anos de histórico, lidos de vez em quando | responde em segundos, não em milissegundos |
| [Métricas do CloudWatch](/conceitos/metricas-do-cloudwatch) | saúde do **seu sistema** | cada combinação de nomes é cobrada como uma métrica |
| Timestream for InfluxDB | muitas medidas por segundo e painéis ao vivo | um servidor a mais, por hora |

O TimescaleDB, uma extensão conhecida do PostgreSQL para isso, não estava na lista de extensões do RDS que consultamos. Para usá-lo, é preciso um servidor seu ou o serviço da própria empresa.

## Escolher pela conta de linhas

Antes de qualquer banco, multiplique:

```text leituras por dia
aparelhos × medidas por aparelho × (86.400 ÷ intervalo em segundos)
3 × 1 × (86.400 ÷ 120) = 2.160 por dia, 788 mil por ano
```

Menos de um milhão por ano cabe em qualquer PostgreSQL. Com dez mil aparelhos a cada dez segundos, são **86 milhões por dia**: aí a conversa é outra.

## Uma combinação comum

**Quente, morno e frio**

```fluxo
Última hora | DynamoDB ou cache, para o painel
Últimos 90 dias | PostgreSQL, em partições por mês
O resto | arquivos Parquet no S3, por dia
```

E guarde o **resumo por hora** para sempre. Ele é minúsculo e responde quase toda pergunta sobre o passado.

> [!atencao] Hora sem fuso
>
> Uma leitura "28/12 14h" não diz de **onde**. O aparelho manda no fuso dele, o servidor grava em UTC, e o gráfico sai três horas torto. Grave com fuso (`timestamptz`), mande em UTC e converta só na tela.
