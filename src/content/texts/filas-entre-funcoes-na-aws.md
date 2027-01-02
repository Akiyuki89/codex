> [!definicao]
>
> Quando uma função [Lambda](/conceitos/aws-lambda) precisa que outra trabalhe, o caminho óbvio é chamá-la e esperar. Esta página mostra por que isso sai caro e frágil, e como uma fila [SQS](/conceitos/filas-standard-e-fifo-no-sqs) no meio separa o ritmo de quem **recebe** do ritmo de quem **faz**.

> [!analogia] O cesto entre a lavagem e o ferro
>
> Na lavanderia, quem lava não fica parado com a camisa molhada na mão esperando quem passa. Há um **cesto** entre os dois. Chegou muita roupa? O cesto enche, e ninguém larga nada no chão. Quem passa adoeceu? A lavagem continua. E basta **olhar o cesto** para saber se falta gente no ferro.

```animacao
cesto-de-roupa-aws
```

## O mesmo trabalho, dos dois jeitos

Emitir a nota fiscal leva 1 segundo. Um cliente fecha três pedidos:

```py emitir.py
import json, time

def handler(evento, contexto):
    for registro in evento.get("Records", [{"body": json.dumps(evento)}]):
        pedido = json.loads(registro["body"])["pedido"]
        time.sleep(1)                       # a prefeitura demora
        print("NOTA emitida", pedido)
```

```py direto.py
import boto3, json
nuvem = boto3.client("lambda")

def handler(evento, contexto):
    nuvem.invoke(FunctionName="quitanda-emitir",         # espera a outra terminar
                 Payload=json.dumps({"pedido": evento["pedido"]}))
    return "ok"
```

```py pela_fila.py
import boto3, json, os
fila = boto3.client("sqs")

def handler(evento, contexto):
    fila.send_message(QueueUrl=os.environ["FILA"],       # entrega e vai embora
                      MessageBody=json.dumps({"pedido": evento["pedido"]}))
    return "ok"
```

O gatilho liga a fila à função que emite, com no máximo **duas** cópias ao mesmo tempo:

```bash ligar.sh
aws lambda create-event-source-mapping --function-name quitanda-emitir \
  --event-source-arn arn:aws:sqs:sa-east-1:123456789012:quitanda-notas \
  --batch-size 5 --scaling-config MaximumConcurrency=2 \
  --function-response-types ReportBatchItemFailures \
  --query '{lote:BatchSize,teto:ScalingConfig.MaximumConcurrency}'
```

```json saída
{
    "lote": 5,
    "teto": 2
}
```

```text saída
esperando a outra:   3,1 s para responder três pedidos
pela fila:           0,1 s para responder três pedidos
notas emitidas ao todo: 6
```

As duas formas emitiram as três notas. Na segunda, o cliente foi embora quase na hora. O tempo é de um [emulador](/conceitos/emular-a-aws-no-computador-com-moto-e-localstack) no computador; na AWS, o envio à fila costuma levar poucos milésimos.

## A conta de esperar

Enquanto a primeira espera, **as duas** estão sendo cobradas. Um milhão de pedidos por mês, 1 segundo de espera, 512 MB:

```text Uma esperando a outra
Lambda, chamadas  2.000.000 chamadas  US$      0,40
Quem trabalha           500.000 GB-s  US$      6,67
Quem só espera          525.000 GB-s  US$      7,00
---------------------------------------------------
Total do mês                          US$     14,07
```

```text Com a fila no meio, em lotes de 5
Lambda, chamadas        1.200.000 chamadas  US$      0,24
Quem trabalha                 500.000 GB-s  US$      6,67
Quem entrega à fila            15.000 GB-s  US$      0,20
SQS Standard, chamadas  1.400.000 chamadas  US$      0,56
---------------------------------------------------------
Total do mês                                US$      7,67
```

Preços de São Paulo em 1º de janeiro de 2027, sem o nível gratuito. As três chamadas da SQS são enviar, ler e apagar; ler e apagar são feitos em lote. E a conta nem é o pior. Com a função que emite fora do ar, a primeira versão **perde o pedido**. Na segunda, ele espera no cesto.

## Os números da fila

**Ajuste nesta ordem**

```fluxo
Tempo limite da função | o lote inteiro, no pior caso: 5 notas × 2 s = 10 s
Visibilidade da fila | 6 vezes o tempo limite: 60 s
Tentativas antes da fila de mortos | 5 ou mais
Teto do gatilho | o que o serviço de trás aguenta: 2 a 1.000
Guarda da mensagem | até 14 dias; o padrão é 4
```

Visibilidade menor que o tempo da função é o defeito clássico. A mensagem **reaparece** enquanto ainda é processada, outra cópia pega, e saem duas notas. A Lambda recusa criar o gatilho nesse caso, mas **não confere de novo** quando você aumenta o tempo da função depois.

## Está dando conta?

O tamanho da fila engana: 10 mil mensagens podem ser dois minutos de trabalho ou dois dias. Olhe a **idade da mais velha**:

```bash alarme.sh
aws cloudwatch put-metric-alarm --alarm-name notas-atrasadas \
  --namespace AWS/SQS --metric-name ApproximateAgeOfOldestMessage \
  --dimensions Name=QueueName,Value=quitanda-notas \
  --statistic Maximum --period 60 --evaluation-periods 5 \
  --threshold 600 --comparison-operator GreaterThanThreshold \
  --alarm-actions arn:aws:sns:sa-east-1:123456789012:plantao
```

"A nota mais antiga espera há mais de 10 minutos, por 5 minutos seguidos." Crie um segundo [alarme](/conceitos/alarmes-do-cloudwatch), de "há alguma mensagem na fila de mortos".

Para saber quanto demora para esvaziar:

```text Chegaram 30.000 notas de uma vez
2 cópias × 1 nota por segundo = 2 por segundo
30.000 ÷ 2 = 15.000 s, umas 4 horas
```

Quatro horas servem? Se não, aumente o teto até onde a prefeitura aguenta.

## Fila não é a única ligação

| Precisa de | Use |
| --- | --- |
| Um trabalho, feito uma vez, com calma | SQS |
| O mesmo aviso para vários | [SNS](/conceitos/sns-com-sqs-um-para-muitos) ou [EventBridge](/conceitos/event-bus-e-regras-no-eventbridge) |
| Vários passos, com desvio e volta | [Step Functions](/conceitos/desenhar-um-fluxo-de-estados-no-step-functions) |
| A resposta **agora**, na mesma tela | chame a mesma regra como biblioteca, na mesma função |

A última linha resolve metade dos casos. Se a segunda função só existe para reaproveitar código, ela devia ser um **módulo importado**, e não uma função.

> [!atencao] "Ok" não quer dizer "feito"
>
> Com a fila, a resposta ao cliente passa a ser "recebemos". A tela precisa dizer isso, e algo precisa avisar quando a nota sair ou falhar. Quem esquece essa parte troca um erro visível por um **silêncio**.
