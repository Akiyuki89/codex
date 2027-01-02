> [!definicao]
>
> No **EMR Serverless**, não existe cluster para criar. Você cadastra uma **aplicação** (qual programa, qual versão, qual o teto) e manda **trabalhos** para ela. O serviço busca as máquinas, roda o [Spark](/conceitos/spark-e-hadoop-gerenciados-na-aws) ou o Hive e devolve tudo no fim.

> [!analogia] Os diaristas da colheita
>
> Na safra de caju, a Jandira não contrata vinte pessoas para o ano todo. Ela liga para quem arruma **diaristas** e diz: "preciso colher dez fileiras, e no máximo vinte pessoas". Eles chegam, colhem, recebem pelas horas e vão embora. Ela só precisa dizer **o serviço e o limite**.

```animacao
diaristas-da-colheita-aws
```

## As três palavras

| Nome | O que é | No mutirão |
|---|---|---|
| **Aplicação** | versão do Spark, teto e rede | o contrato com quem arruma gente |
| **Trabalho** (*job run*) | uma execução do seu programa | a colheita de hoje |
| **Worker** | uma máquina do trabalho: um *driver* que coordena e vários *executors* | os diaristas |

## Do cadastro ao trabalho

O papel do IAM diz a que pastas do S3 o programa pode chegar. O resto são dois comandos:

```bash
aws emr-serverless create-application --name quitanda-fechamento \
  --release-label emr-7.14.0 --type SPARK \
  --maximum-capacity cpu=64vCPU,memory=256GB,disk=1000GB \
  --auto-stop-configuration enabled=true,idleTimeoutMinutes=5 \
  --query applicationId --output text > app.txt

aws emr-serverless get-application --application-id "$(cat app.txt)" \
  --query 'application.[name, releaseLabel, maximumCapacity.cpu, autoStopConfiguration.idleTimeoutMinutes]' \
  --output text
```

```text saída
quitanda-fechamento	emr-7.14.0	64vCPU	5
```

(Saída do [emulador](/conceitos/emular-a-aws-no-computador-com-moto-e-localstack).) O trabalho em si é para rodar na sua conta, porque o emulador não executa Spark:

```bash
aws emr-serverless start-job-run --application-id "$(cat app.txt)" \
  --execution-role-arn arn:aws:iam::123456789012:role/quitanda-spark \
  --job-driver '{"sparkSubmit": {
      "entryPoint": "s3://quitanda-dados/programas/vendas_spark.py",
      "sparkSubmitParameters": "--conf spark.executor.cores=4 --conf spark.executor.memory=14g"}}' \
  --configuration-overrides '{"monitoringConfiguration": {
      "s3MonitoringConfiguration": {"logUri": "s3://quitanda-dados/registros/"}}}'
```

O estado passa por `SUBMITTED`, `PENDING`, `SCHEDULED`, `RUNNING` e termina em `SUCCESS` ou `FAILED`. Sem a última parte, a dos registros, você recebe um `FAILED` e pouca pista do motivo.

## O tamanho de cada máquina

| vCPUs | Memória |
|---|---|
| 1 | de 2 a 8 GB |
| 2 | de 4 a 16 GB |
| 4 | de 8 a 30 GB |
| 8 | de 16 a 60 GB |
| 16 | de 32 a 120 GB |
| 32 | 60, 120 ou 244 GB |

Cada uma traz 20 GB de disco sem custo extra e aceita até 200 GB.

O Spark pede **mais memória do que você escreveu**: soma uma folga de 10%. Pedir `30g` em uma máquina de 4 vCPUs dá 33 GB, e passa do teto de 30. Por isso o exemplo usa `14g`, e a documentação sugere perto de `27g` para quem quer os 30.

```py folga.py
for pedido in (14, 27, 30):
    real = pedido * 1.10
    print(f"pedi {pedido} GB -> ocupa {real:.1f} GB ->", "cabe" if real <= 30 else "não cabe em 30 GB")
```

O resultado:

```text saída
pedi 14 GB -> ocupa 15.4 GB -> cabe
pedi 27 GB -> ocupa 29.7 GB -> cabe
pedi 30 GB -> ocupa 33.0 GB -> não cabe em 30 GB
```

## O teto e a cota

Existem dois limites diferentes, e os dois precisam ser vistos no primeiro dia:

- **`maximum-capacity`**: o seu teto por aplicação. Sem ele, um programa com defeito pode crescer bastante antes de alguém notar.
- **Cota da conta**: **16 vCPUs ao mesmo tempo**, somando todas as aplicações da região. É ajustável, mas precisa [ser pedida](/conceitos/pedir-aumento-de-limite-na-aws).

Dezesseis vCPUs dão um driver e três executors de 4 vCPUs. O teto de 64 do nosso exemplo só vale depois que a cota subir.

## Frio ou aquecido

Um trabalho que chega com a aplicação parada espera as máquinas nascerem, o que costuma levar de dezenas de segundos a alguns minutos. Para trabalho de madrugada, tanto faz. Para uma pessoa esperando na tela, existe a **capacidade pré-iniciada**: máquinas prontas. Elas são cobradas enquanto a aplicação estiver ligada, mesmo sem trabalho. Aí o desligamento automático (15 minutos de ócio por padrão) volta a importar.

## Quanto custa

Você paga por **vCPU-hora, GB-hora de memória e disco acima de 20 GB**, do começo ao fim do trabalho, por segundo. Os valores de São Paulo estão na página de preços do EMR. Para estimar, multiplique:

```py horas.py
maquinas, vcpu, gb, minutos = 11, 4, 16, 20       # 1 driver e 10 executors
print("vCPU-horas:", round(maquinas * vcpu * minutos / 60, 2))
print("GB-horas:  ", round(maquinas * gb * minutos / 60, 2))
```

O resultado:

```text saída
vCPU-horas: 14.67
GB-horas:   58.67
```

Dobrar o número de máquinas e reduzir o tempo à metade custa **o mesmo**. Por isso, neste modelo, pressa é de graça até o ponto em que dividir mais deixa de ajudar.

## EMR Serverless ou Glue?

| | EMR Serverless | [Glue](/conceitos/jobs-de-etl-no-glue) |
|---|---|---|
| Motores | Spark e Hive | Spark e Python comum |
| Controle | tamanho de cada máquina, versões, imagem própria | tipos prontos de máquina |
| Vem junto | só o motor | catálogo, agenda, qualidade, telas de arrastar |
| Costuma vencer | time que já conhece Spark | time que quer tudo pronto |

> [!atencao] O trabalho que não sai do lugar
>
> O programa fica em `PENDING` e ninguém entende por quê. Quase sempre é a cota de 16 vCPUs ou o teto da própria aplicação: outro trabalho está usando tudo. Veja **Service Quotas** antes de mexer no código.
