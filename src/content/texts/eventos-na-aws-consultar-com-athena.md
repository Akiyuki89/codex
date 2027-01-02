> [!definicao]
>
> Os eventos estão em arquivos Parquet no S3. O **Athena** lê esses arquivos com SQL, sem banco ligado, e cobra pelos bytes lidos. Falta contar a ele **que colunas existem** e **em que pasta está cada dia**.

> [!analogia] O calendário de gavetas
>
> A Jandira tem um armário com uma gaveta por dia, e a data escrita na frente. "Quanto saiu na semana passada?" Ela abre **sete gavetas** e deixa as outras trezentas fechadas. Ninguém precisa de uma lista das gavetas: dá para **calcular** qual é a de 8 de janeiro.

```animacao
calendario-de-gavetas-aws
```

## A tabela que não guarda nada

```hcl consulta.tf
resource "aws_glue_catalog_table" "eventos" {
  name          = "eventos"
  database_name = aws_glue_catalog_database.rastro.name
  table_type    = "EXTERNAL_TABLE"

  # o Athena calcula as pastas em vez de procurá-las em uma lista
  parameters = {
    "classification"            = "parquet"
    "projection.enabled"        = "true"
    "projection.dia.type"       = "date"
    "projection.dia.format"     = "yyyy-MM-dd"
    "projection.dia.range"      = "2027-01-01,NOW+1DAYS"
    "storage.location.template" = "s3://${aws_s3_bucket.rastro.bucket}/eventos/dia=$${dia}/"
  }

  partition_keys {
    name = "dia"
    type = "string"
  }

  storage_descriptor {
    location      = "s3://${aws_s3_bucket.rastro.bucket}/eventos/"
    input_format  = "org.apache.hadoop.hive.ql.io.parquet.MapredParquetInputFormat"
    output_format = "org.apache.hadoop.hive.ql.io.parquet.MapredParquetOutputFormat"
    ser_de_info { serialization_library = "org.apache.hadoop.hive.ql.io.parquet.serde.ParquetHiveSerDe" }

    dynamic "columns" {
      for_each = {
        evento     = "string"
        entrega    = "bigint"
        situacao   = "string"
        motivo     = "string"
        cidade     = "string"
        entregador = "string"
        quando     = "timestamp"
      }
      content {
        name = columns.key
        type = columns.value
      }
    }
  }
}
```

O miolo importante são os `parameters`. Pelo caminho comum, cada pasta nova precisa ser **registrada** no catálogo, por um comando ou por um robô que passa de hora em hora. Com a **projeção**, o Athena calcula: "o dia 8 mora em `dia=2027-01-08/`". A gaveta de hoje já existe no momento em que o primeiro arquivo cai nela.

O `$${dia}` com dois cifrões é coisa do Terraform: um só seria trocado por uma variável dele.

## A visão que tira as repetições

O Firehose e o EventBridge prometem entregar **pelo menos uma vez**. De vez em quando, são duas. Em vez de lembrar disso em cada consulta, uma visão resolve para todas:

```sql visao.sql
CREATE OR REPLACE VIEW mudancas AS
SELECT evento, entrega, situacao, motivo, cidade, entregador, quando, dia
FROM (
  SELECT *, row_number() OVER (PARTITION BY evento ORDER BY dia) AS vez
  FROM eventos
)
WHERE vez = 1;
```

Os exemplos abaixo usam uma semana de entregas fictícias, com 1% de repetições de propósito. As consultas rodaram no DuckDB, que aceita este SQL. No Athena, elas não foram executadas.

```text antes e depois da visão
linhas_na_tabela  eventos_diferentes
22865                          22617
```

Sem ela, 1% das entregas contaria em dobro. É pouco, e é exatamente o tipo de erro que faz alguém dizer "esse relatório nunca bate".

## Pergunta 1: quanto demora?

```sql tempo.sql
WITH viagens AS (
  SELECT entrega, cidade,
         min(quando) FILTER (WHERE situacao = 'saiu')     AS saiu,
         max(quando) FILTER (WHERE situacao = 'entregue') AS chegou
  FROM mudancas
  WHERE dia BETWEEN '2027-01-04' AND '2027-01-10'
  GROUP BY entrega, cidade
)
SELECT cidade,
       count(*) AS entregues,
       round(avg(date_diff('minute', saiu, chegou))) AS media_min,
       approx_percentile(date_diff('minute', saiu, chegou), 0.9) AS nove_em_dez
FROM viagens
WHERE saiu IS NOT NULL AND chegou IS NOT NULL
GROUP BY cidade
ORDER BY nove_em_dez DESC;
```

```text minutos, por cidade
cidade          entregues  media_min  nove_em_dez
Belo Horizonte       1069        106          168
São Paulo            4809         81          131
Santos               2110         56           91
Campinas             2639         46           74
```

Cada entrega tem duas linhas, a da saída e a da chegada. O `FILTER` pega a hora de cada uma e põe lado a lado.

Olhe as duas últimas colunas. Em São Paulo a média parece boa, e **uma em cada dez** entregas passa bem dela. Quem liga reclamando é essa. Prometa ao cliente o número da direita.

## Pergunta 2: por que falha?

```sql motivos.sql
SELECT motivo, count(*) AS vezes,
       round(100.0 * count(*) / sum(count(*)) OVER (), 1) AS por_cento
FROM mudancas
WHERE situacao = 'falhou' AND dia BETWEEN '2027-01-04' AND '2027-01-10'
GROUP BY motivo
ORDER BY vezes DESC;
```

O resultado:

```text saída
motivo            vezes  por_cento
ninguém em casa     365       55.3
endereço errado     143       21.7
portaria fechada    105       15.9
cesta amassada       47        7.1
```

Mais da metade é gente fora de casa. Nenhum servidor resolve isso. Um aviso na véspera, com a faixa de horário, resolve. É para esse tipo de descoberta que o pipeline existe.

## Pergunta 3: o que sumiu?

```sql sumidas.sql
SELECT entrega, max(cidade) AS cidade, max(entregador) AS entregador, max(quando) AS ultima_noticia
FROM mudancas
WHERE dia >= '2027-01-09'
GROUP BY entrega
HAVING count_if(situacao IN ('entregue', 'falhou')) = 0
ORDER BY ultima_noticia
LIMIT 3;
```

```text saíram e não deram mais notícia
entrega          cidade  entregador       ultima_noticia
11469    Santos          e28         2027-01-09 13:05:00
11641    Belo Horizonte  e221        2027-01-09 17:42:00
11069    São Paulo       e96         2027-01-09 18:10:00
```

A hora está em UTC. Para mostrar na tela de alguém, converta: `at_timezone(with_timezone(quando, 'UTC'), 'America/Sao_Paulo')`.

## O evento que chegou atrasado

A pasta é o dia da **chegada**. Um evento de sexta, 23h50, pode estar na gaveta de sábado. Quem pergunta por "sexta" filtrando só `dia` perde esses. A forma segura usa as duas datas:

```sql sexta-feira, sem perder os atrasados
WHERE dia BETWEEN '2027-01-08' AND '2027-01-10'   -- que gavetas abrir, com folga
  AND quando >= timestamp '2027-01-08 03:00:00'   -- meia-noite de São Paulo, em UTC
  AND quando <  timestamp '2027-01-09 03:00:00'
```

O primeiro filtro é **dinheiro**: decide o que é lido. O segundo é **verdade**: decide o que conta.

## Quanto custa perguntar

```text a semana inteira, guardada
em JSON:      4,2 MB
em Parquet:   1,1 MB
```

O Athena cobra no mínimo 10 MB por consulta, e a semana inteira cabe em menos que isso:

```text mil consultas
Athena, dados lidos  0,01 TB lidos  US$      0,09
-------------------------------------------------
Total do mês                        US$      0,09
```

O perigo é a consulta sem filtro de `dia`, daqui a três anos. O grupo de trabalho tem um teto de 1 GB por consulta: passou disso, é cancelada.

```ramos
Quem vai perguntar?
Uma pessoa que sabe SQL -> o editor do Athena
Dez pessoas, todo dia, os mesmos gráficos -> Quick Sight, com os dados copiados para ele
Uma tela do sistema, com milhares de acessos -> guarde o resultado pronto em um banco
```

Essa última é um engano comum. O Athena leva segundos por consulta e tem limite de consultas ao mesmo tempo. Ele serve ao relatório, e não à página do cliente.

A seguir, [o que fazer quando algo falha](/conceitos/eventos-na-aws-falhas-e-reprocessamento).

> [!atencao] `SELECT *` no Parquet
>
> No Parquet, cada coluna fica guardada separada, e a consulta paga só as que usa. `SELECT *` lê todas. Em uma tabela de sete colunas, a diferença é pequena. Em uma de oitenta, é a fatura. Peça pelo nome o que você quer ver.
