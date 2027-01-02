> [!definicao]
>
> **ETL** quer dizer extrair, transformar e carregar: pegar dados crus, arrumar e gravar onde dá para usar. O **AWS Glue** roda esses programas, chamados **jobs**. Você entrega o código e diz quantas máquinas quer, e ele cuida do resto.

> [!analogia] A bancada de seleção
>
> O caminhão traz caixas misturadas, com folhas e frutas amassadas. Na **bancada**, três pessoas tiram o lixo, separam por tamanho, põem a etiqueta e mandam para a prateleira. Quando o caminhão acaba, a bancada é desmontada. E há um **risco de giz** no chão, mostrando até onde ontem já foi feito.

```animacao
bancada-de-selecao-aws
```

## Três tipos de job

| Tipo | Roda | Para |
|---|---|---|
| **Python shell** | um programa Python comum, em uma máquina pequena | arquivo pequeno, chamar uma API, mover coisas |
| **Spark** | um programa dividido em várias máquinas | dezenas de GB ou mais |
| **Streaming** | Spark que não para, lendo de um stream | gravar eventos em lotes pequenos |

O quarto tipo, *Ray*, **não aceita clientes novos** desde 2026.

## Um job de Spark

Ele lê o bruto, corrige tipos, tira repetidos e grava em Parquet, separado por dia. Este programa roda no Glue e não foi executado aqui:

```py limpar_vendas.py
import sys
from awsglue.context import GlueContext
from awsglue.job import Job
from awsglue.utils import getResolvedOptions
from pyspark.context import SparkContext
from pyspark.sql import functions as F

args = getResolvedOptions(sys.argv, ["JOB_NAME", "dia"])
glue = GlueContext(SparkContext.getOrCreate())
spark = glue.spark_session
spark.conf.set("spark.sql.sources.partitionOverwriteMode", "dynamic")
job = Job(glue)
job.init(args["JOB_NAME"], args)

bruto = spark.read.json(f"s3://quitanda-lago/bruto/vendas/dt={args['dia']}/")
limpo = (bruto
         .withColumn("valor", F.regexp_replace("valor", ",", ".").cast("decimal(10,2)"))
         .withColumn("cep", F.lpad(F.col("cep").cast("string"), 8, "0"))
         .filter(F.col("valor") > 0)
         .dropDuplicates(["pedido"])
         .withColumn("dt", F.lit(args["dia"])))

(limpo.repartition(4)
      .write.mode("overwrite").partitionBy("dt")
      .parquet("s3://quitanda-lago/tratado/vendas/"))
job.commit()
```

Três decisões dele valem para qualquer job:

1. **O dia vem de fora.** Para refazer 12 de novembro, é só mandar outra data.
2. **Ele substitui o dia inteiro**, e não acrescenta. Rodar duas vezes dá o mesmo resultado. O modo `dynamic` é o que impede a substituição de apagar os outros dias.
3. **`repartition(4)`** grava quatro arquivos, e não duzentos pedacinhos.

## Criar e chamar

```bash
aws glue create-job --name limpar-vendas \
  --role arn:aws:iam::123456789012:role/quitanda-glue \
  --glue-version 6.0 --worker-type G.1X --number-of-workers 2 --timeout 30 \
  --command Name=glueetl,ScriptLocation=s3://quitanda-codigo/limpar_vendas.py,PythonVersion=3 \
  --default-arguments '{"--enable-metrics": "true"}' --query Name --output text

aws glue start-job-run --job-name limpar-vendas \
  --arguments '{"--dia": "2026-12-01"}' --query 'JobRunId != null'
```

```text saída
limpar-vendas
true
```

**Ponha o `timeout`.** Ele é em minutos, e o valor de fábrica é de muitas horas: um job travado cobra por todas elas. (Saída do [emulador](/conceitos/emular-a-aws-no-computador-com-moto-e-localstack), que registra a chamada e não roda Spark.)

Em janeiro de 2027, a versão usada quando você não diz nada é a **6.0**, com Spark 4.1 e Python 3.13. A 6.1 já existe e usa processadores Graviton por padrão. As versões 0.9, 1.0 e 2.0 chegaram ao fim em abril de 2026.

## O marcador

O **bookmark** lembra o que já foi lido, para o job pegar só o novo. Por dentro, é uma anotação guardada no fim de cada execução que deu certo:

```py marcador.py
import json, os
chegaram = {"a.json": 1, "b.json": 2, "c.json": 3}          # arquivo: hora em que chegou

def rodar(arquivos, falha=False):
    marca = json.load(open("marca.json")) if os.path.exists("marca.json") else 0
    novos = [n for n, hora in arquivos.items() if hora > marca]
    print("leu", novos or "nada", "-> falhou, a marca não andou" if falha else "")
    if not falha and novos:
        json.dump(max(arquivos[n] for n in novos), open("marca.json", "w"))

rodar({"a.json": 1, "b.json": 2})
rodar(chegaram, falha=True)
rodar(chegaram)
rodar(chegaram)
```

O resultado:

```text saída
leu ['a.json', 'b.json'] 
leu ['c.json'] -> falhou, a marca não andou
leu ['c.json'] 
leu nada 
```

Liga-se com `--job-bookmark-option job-bookmark-enable`, e só funciona se o programa chamar `job.init` e `job.commit`. Esquecer o `commit` faz o job reler tudo, todo dia, e a conta crescer um pouco a cada semana.

## Quanto custa

A medida é a **DPU**: 4 vCPUs e 16 GB. Uma máquina `G.1X` vale 1 DPU, e o mínimo são 2. Cobra-se por segundo, com mínimo de 1 minuto. Um job diário de 6 minutos, pequeno e grande:

```text Duas máquinas, 6 minutos por dia
Glue 6, trabalho de ETL  6 DPU-hora  US$      2,90
--------------------------------------------------
Total do mês                         US$      2,90
```

```text Vinte máquinas, 6 minutos por dia
Glue 6, trabalho de ETL  60 DPU-hora  US$     28,98
---------------------------------------------------
Total do mês                          US$     28,98
```

Preço de São Paulo em 1º de janeiro de 2027, sujeito a mudança. O modo **Flex** custa menos e pode demorar para começar: serve para o que não tem hora.

O erro de conta mais comum é pedir dez máquinas "por garantia" para ler 200 MB. Nove ficam olhando. Ligue as métricas, veja quantas trabalham e diminua.

## Quando não usar

| Situação | Melhor |
|---|---|
| Arquivo de até algumas centenas de MB, poucos minutos | [Lambda](/conceitos/estrutura-de-uma-funcao-que-da-para-testar-na-lambda) |
| A transformação cabe em um `SELECT` | [CTAS no Athena](/conceitos/particoes-parquet-e-custo-no-athena) |
| Só copiar o banco para o warehouse | [zero-ETL](/conceitos/zero-etl-do-banco-ao-warehouse-sem-pipeline-no-redshift) |
| Ajuste fino de Spark, imagem própria | [EMR Serverless](/conceitos/emr-serverless-na-aws) |

> [!atencao] O job que soma em vez de trocar
>
> Com `mode("append")`, o job que falhou no meio e rodou de novo grava metade dos dados **duas vezes**. As vendas do dia dobram, e a descoberta vem na reunião. Substitua a partição inteira, ou use [Iceberg](/conceitos/tabelas-iceberg-no-athena) com `MERGE`.
