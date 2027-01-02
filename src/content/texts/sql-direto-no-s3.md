> [!definicao]
>
> O **Amazon Athena** responde perguntas em **SQL** sobre **arquivos** que já estão no S3: CSV, JSON, Parquet. Não há banco para criar, e nada fica ligado. Você paga pela quantidade de dados que cada pergunta **lê**.

> [!analogia] O pesquisador por página lida
>
> No arquivo da prefeitura há um pesquisador. Você pergunta "quantas notas de manga em dezembro?", e ele abre as caixas e responde. Ele cobra **por página que folheou**, e não pela resposta. Pedir "só as dez primeiras" não barateia se ele precisou folhear tudo para achar.

```animacao
pesquisador-por-pagina-aws
```

## Da pasta à resposta

**Uma consulta no Athena**

```fluxo
Você escreve o SQL | no console, em um programa ou em um painel
O catálogo diz onde e como | pasta, formato, colunas
Dezenas de máquinas leem o S3 | por alguns segundos
A resposta volta | e fica guardada por um tempo
Você paga os bytes lidos | arredondados, com mínimo de 10 MB
```

O motor por baixo é parente do **Trino**, um programa aberto para SQL em muitos arquivos. Desde dezembro de 2026 há um segundo motor, o **DuckDB**, em prévia, pensado para perguntas pequenas e frequentes.

## Criar a tabela

A tabela é só uma descrição, guardada no [catálogo do Glue](/conceitos/catalogo-de-dados-e-crawlers-no-glue). Os comandos deste tipo são para a sua conta:

```sql criar.sql
CREATE EXTERNAL TABLE quitanda.entregas (
  pedido  bigint,
  cidade  string,
  minutos int
)
ROW FORMAT SERDE 'org.openx.data.jsonserde.JsonSerDe'
LOCATION 's3://quitanda-lago/bruto/entregas/';
```

`EXTERNAL` avisa que os dados são de fora. Um `DROP TABLE` apaga a descrição, e **os arquivos ficam**.

O `LOCATION` é sempre uma **pasta**, terminada em barra. Tudo o que houver dentro é lido, inclusive aquele arquivo de teste esquecido.

## Perguntar

O SQL é o padrão. Esta pergunta roda também em um PostgreSQL local, com dados pequenos, e é de lá a resposta abaixo:

```sql atraso.sql
SELECT cidade,
       count(*)                                         AS entregas,
       round(avg(minutos))                              AS media,
       count(*) FILTER (WHERE minutos > 60)             AS atrasadas
FROM entregas
GROUP BY cidade
HAVING count(*) >= 3
ORDER BY atrasadas DESC, cidade;
```

```text saída
  cidade  | entregas | media | atrasadas 
----------+----------+-------+-----------
 Recife   |        3 |    66 |         2
 Curitiba |        3 |    44 |         1
(2 rows)
```

## O grupo de trabalho

Um **workgroup** separa times e, mais importante, **põe limite**:

```bash
aws athena create-work-group --name analistas \
  --configuration '{
    "EnforceWorkGroupConfiguration": true,
    "BytesScannedCutoffPerQuery": 53687091200,
    "PublishCloudWatchMetricsEnabled": true,
    "ResultConfiguration": {"OutputLocation": "s3://quitanda-athena-respostas/analistas/"}
  }'

aws athena get-work-group --work-group analistas \
  --query 'WorkGroup.[Name, Configuration.BytesScannedCutoffPerQuery]' --output text
```

```text saída
analistas	53687091200
```

Aquele número é 50 GB. Passou disso, a consulta é **cancelada**. O que ela já leu até ali é cobrado.

As respostas ficam em um bucket seu, e acumulam para sempre se ninguém limpar: ponha uma [regra de expiração](/conceitos/classes-de-armazenamento-e-ciclo-de-vida-no-s3) de alguns dias. Outra opção é deixar o resultado **gerenciado pelo Athena**, que apaga sozinho e não cobra por isso.

## Quanto custa

O preço é por **terabyte lido**. Uma tabela de 200 GB em CSV, consultada vinte vezes por dia:

```text Lendo tudo, 20 vezes por dia
Athena, dados lidos  120 TB lidos  US$  1.080,00
------------------------------------------------
Total do mês                       US$  1.080,00
```

A mesma pergunta com os dados [organizados](/conceitos/particoes-parquet-e-custo-no-athena), lendo 2 GB por vez:

```text Lendo só o necessário
Athena, dados lidos  1,20 TB lidos  US$     10,80
-------------------------------------------------
Total do mês                        US$     10,80
```

Preços de São Paulo em 1º de janeiro de 2027, sujeitos a mudança. Somam-se os pedidos ao S3, que pesam quando há milhares de arquivos pequenos.

O que **não** diminui a leitura: `LIMIT`, uma resposta pequena, um `WHERE` em coluna comum de um CSV. O que diminui: pedir menos **colunas** em Parquet e filtrar por **partição**.

## Pelo programa

Uma consulta é assíncrona: pede, espera, busca.

```py perguntar.py
import time, boto3
athena = boto3.client("athena")

def perguntar(sql, grupo="analistas", espera=60):
    q = athena.start_query_execution(QueryString=sql, WorkGroup=grupo)["QueryExecutionId"]
    for _ in range(espera):
        e = athena.get_query_execution(QueryExecutionId=q)["QueryExecution"]
        if e["Status"]["State"] in ("SUCCEEDED", "FAILED", "CANCELLED"):
            break
        time.sleep(1)
    if e["Status"]["State"] != "SUCCEEDED":
        raise RuntimeError(e["Status"].get("StateChangeReason", "demorou demais"))
    print("MB lidos:", e["Statistics"]["DataScannedInBytes"] / 1e6)
    return athena.get_query_results(QueryExecutionId=q)["ResultSet"]["Rows"]
```

Valor que vem de uma pessoa nunca é colado no texto do SQL: use `ExecutionParameters`, com `?` no lugar, para não abrir espaço a [injeção](/conceitos/consultas-preparadas-contra-injecao-de-sql).

## Quando não usar

- Tela que precisa responder em 50 milissegundos: um banco. O Athena leva segundos.
- O mesmo painel aberto por 200 pessoas o dia todo: guarde o resultado ou use o [Redshift](/conceitos/o-que-e-um-data-warehouse-no-redshift).
- Corrigir uma linha: só em [tabelas Iceberg](/conceitos/tabelas-iceberg-no-athena).

> [!atencao] Resultado vazio sem erro
>
> A consulta volta zero linhas, e você jura que os arquivos estão lá. Confira na ordem: a **partição** de hoje está no catálogo? O `LOCATION` tem a barra no fim? O JSON tem **um objeto por linha**? Arquivos JSON bonitos, com o objeto espalhado em várias linhas, não são lidos.
