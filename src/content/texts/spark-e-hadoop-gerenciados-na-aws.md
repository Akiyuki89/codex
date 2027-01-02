> [!definicao]
>
> O **Amazon EMR** é um serviço que monta um grupo de computadores (um **cluster**) já com programas de dados grandes instalados. O mais usado é o **Spark**, que divide um cálculo entre todas as máquinas e junta as respostas. O **Hadoop** é o avô dele, de quem o EMR herdou o nome.

> [!analogia] O mutirão da contagem
>
> No fim do ano, a Jandira precisa contar **40 mil caixas** em quatro galpões. Uma pessoa levaria um mês. Ela chama vinte ajudantes: cada um conta **um corredor** e anota num papel. Depois, uma pessoa por fruta junta os papéis daquela fruta. Ninguém viu o galpão inteiro, e a conta fecha em uma tarde.

```animacao
mutirao-da-contagem-aws
```

## O truque por dentro

Todo trabalho do Spark tem os três tempos do mutirão:

**Contar vendas por fruta**

```fluxo
Dividir | cada máquina recebe um pedaço dos arquivos
Contar o seu pedaço | sem falar com as outras
Trocar papéis | tudo de manga vai para a mesma máquina
Juntar | cada máquina soma as frutas que recebeu
```

O terceiro passo se chama **shuffle** (embaralhar). É o único em que as máquinas conversam, e por isso é o mais lento. Quem entende isso já sabe por onde começar a acelerar um trabalho: diminuir o que precisa viajar.

Este programa imita o mutirão em um computador só, com quatro "máquinas":

```py mutirao.py
from collections import Counter, defaultdict

vendas = [("manga", 3), ("uva", 1), ("manga", 2), ("caqui", 5),
          ("uva", 4), ("manga", 1), ("caqui", 2), ("uva", 2)] * 1000

def dividir(linhas, n):
    return [linhas[i::n] for i in range(n)]

def contar(pedaco):                       # roda em cada máquina
    c = Counter()
    for fruta, qtd in pedaco:
        c[fruta] += qtd
    return c

def trocar(contagens, n):                 # o shuffle
    destino = defaultdict(list)
    for c in contagens:
        for fruta, total in c.items():
            destino[sum(fruta.encode()) % n].append((fruta, total))
    return destino

pedacos = dividir(vendas, 4)
parciais = [contar(p) for p in pedacos]
destino = trocar(parciais, 2)

print("linhas lidas:    ", sum(map(len, pedacos)))
print("papéis trocados: ", sum(map(len, destino.values())))
for maquina, papeis in sorted(destino.items()):
    final = Counter()
    for fruta, total in papeis:
        final[fruta] += total
    print(f"máquina {maquina}:", dict(final))
```

O resultado:

```text saída
linhas lidas:     8000
papéis trocados:  8
máquina 0: {'manga': 6000, 'uva': 7000}
máquina 1: {'caqui': 7000}
```

Oito mil linhas viraram um punhado de papéis. Cada máquina somou o seu pedaço **antes** de mandar. Sem isso, viajariam as oito mil linhas pela rede.

O mesmo cálculo no Spark cabe em poucas linhas, e o Spark decide sozinho como dividir. Este trecho é para rodar em um cluster e não foi executado aqui:

```py vendas_spark.py
from pyspark.sql import SparkSession, functions as F

spark = SparkSession.builder.appName("vendas-por-fruta").getOrCreate()
vendas = spark.read.parquet("s3://quitanda-dados/vendas/")
(vendas.groupBy("fruta")
       .agg(F.sum("quantidade").alias("total"))
       .write.mode("overwrite")
       .parquet("s3://quitanda-dados/resumo/por-fruta/"))
```

## As máquinas do cluster

| Nó | Papel | Pode ser Spot? |
|---|---|---|
| **Primário** | distribui o trabalho e acompanha | evite: se cair, o cluster acaba |
| **Core** | trabalha e guarda arquivos no disco do cluster (HDFS) | com cuidado: pode perder dado |
| **Task** | só trabalha, não guarda nada | **sim**, é o lugar certo |

[Spot](/conceitos/instancias-spot-na-aws) é máquina com desconto que a AWS pode pedir de volta. Se um nó de task some, o Spark refaz só aquele pedaço em outro.

Os dados ficam no **S3**, lidos pelo endereço `s3://`. Com isso, o cluster pode ser apagado no fim do trabalho. Antigamente eles moravam nos discos das máquinas, e desligar o cluster era perder tudo.

## Três jeitos de usar o EMR

| Forma | Você cuida de | Combina com |
|---|---|---|
| **EMR em EC2** | tipo e quantidade de máquinas | trabalho constante, ajustes finos, Hive, HBase, Trino |
| **EMR no EKS** | do cluster de [Kubernetes](/conceitos/o-que-e-kubernetes) | empresa que já roda tudo em Kubernetes |
| **[EMR Serverless](/conceitos/emr-serverless-na-aws)** | nada além do programa | quase todo caso novo |

## Criar e mandar um trabalho

Um cluster que nasce, faz o trabalho e morre:

```bash
aws emr create-cluster --name quitanda-fechamento \
  --release-label emr-7.14.0 --applications Name=Spark \
  --instance-groups \
    InstanceGroupType=MASTER,InstanceCount=1,InstanceType=m7g.xlarge \
    InstanceGroupType=CORE,InstanceCount=2,InstanceType=m7g.xlarge \
    InstanceGroupType=TASK,InstanceCount=4,InstanceType=m7g.xlarge,BidPrice=0.20 \
  --service-role EMR_DefaultRole --ec2-attributes InstanceProfile=EMR_EC2_DefaultRole \
  --auto-terminate \
  --query ClusterId --output text > cluster.txt

aws emr describe-cluster --cluster-id "$(cat cluster.txt)" \
  --query 'Cluster.InstanceGroups[].[InstanceGroupType, RequestedInstanceCount, Market]' --output text
```

```text saída
TASK	4	SPOT
MASTER	1	ON_DEMAND
CORE	2	ON_DEMAND
```

A saída vem de um [emulador](/conceitos/emular-a-aws-no-computador-com-moto-e-localstack): ele registra o pedido e não liga máquina nenhuma. Na AWS, o cluster leva alguns minutos para ficar pronto.

`--release-label` escolhe o pacote de versões. Em janeiro de 2027, o mais novo da linha 7 é o `emr-7.14.0`.

## Quanto custa

São duas parcelas por máquina e por segundo: o **aluguel da máquina** no EC2 e uma **taxa do EMR** em cima dela. Somam-se os discos. A taxa varia com o tipo de máquina e está na página de preços do EMR: confira lá antes de dimensionar.

A conta que assusta é a do tempo parado. Seis máquinas esquecidas em um feriado de quatro dias, só de aluguel, com uma máquina parecida:

```text Cluster esquecido por 4 dias (sem a taxa do EMR)
EC2 m7g.large  576 horas  US$     74,94
---------------------------------------
Total do mês              US$     74,94
```

## Quando não usar

```ramos
Preciso do EMR?
Os dados cabem na memória de um notebook -> Não: um programa comum resolve
É uma pergunta em SQL sobre arquivos -> Athena
É transformação agendada, em Python -> Glue ou EMR Serverless
Centenas de GB, muitas etapas, ajuste fino -> EMR
```

Os vizinhos dele têm artigo próprio: [Athena](/conceitos/sql-direto-no-s3), para SQL direto nos arquivos, e [Glue](/conceitos/jobs-de-etl-no-glue), para transformação agendada.

Muita empresa monta cluster para 20 GB de dados. O trabalho de dividir, trocar e juntar custa mais do que fazer a conta de uma vez.

> [!atencao] O cluster que ninguém desligou
>
> Um cluster criado para "testar uma coisa" fica no estado `WAITING`, cobrando por segundo, até alguém notar na fatura. Use `--auto-terminate` nos que fazem um trabalho e acabam, e uma **política de desligamento por ociosidade** nos que ficam abertos para estudo. Um [alerta de custo](/conceitos/alertas-de-custo-com-aws-budgets) pega o resto.
