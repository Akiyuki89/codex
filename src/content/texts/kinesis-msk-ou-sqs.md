> [!definicao]
>
> **SQS** é fila: a mensagem é um trabalho, alguém pega, faz e **apaga**. **Kinesis** e **MSK** são streams: a mensagem é um **registro do que aconteceu**, fica guardada, e vários leitores passam por ela sem apagar nada.

> [!analogia] A comanda e o livro-caixa
>
> Na cozinha, cada **comanda** é de um cozinheiro. Fez o prato, rasga. Duas pessoas com a mesma comanda é prato repetido. O **livro-caixa** é o contrário: a contadora, o fiscal e a Jandira leem as mesmas linhas, cada um com a sua régua marcando onde parou, e ninguém arranca a página.

```animacao
comanda-e-livro-caixa-aws
```

## O teste

Os mesmos dois eventos na fila e no stream, e dois leitores em cada um:

```py teste.py
import boto3, json
sqs, kin = boto3.client("sqs"), boto3.client("kinesis")

fila = sqs.create_queue(QueueName="quitanda-pedidos")["QueueUrl"]
kin.create_stream(StreamName="quitanda-pedidos", ShardCount=1)
for pedido in ("812", "813"):
    sqs.send_message(QueueUrl=fila, MessageBody=pedido)
    kin.put_record(StreamName="quitanda-pedidos", PartitionKey=pedido, Data=pedido)

def ler_fila():
    vistos = []
    while m := sqs.receive_message(QueueUrl=fila).get("Messages"):
        vistos += [x["Body"] for x in m]
        for x in m:
            sqs.delete_message(QueueUrl=fila, ReceiptHandle=x["ReceiptHandle"])
    return vistos

def ler_stream():
    i = kin.get_shard_iterator(StreamName="quitanda-pedidos", ShardId="shardId-000000000000",
                               ShardIteratorType="TRIM_HORIZON")["ShardIterator"]
    return [r["Data"].decode() for r in kin.get_records(ShardIterator=i)["Records"]]

print("fila,   leitor 1:", ler_fila())
print("fila,   leitor 2:", ler_fila())
print("stream, leitor 1:", ler_stream())
print("stream, leitor 2:", ler_stream())
```

O resultado:

```text saída
fila,   leitor 1: ['812', '813']
fila,   leitor 2: []
stream, leitor 1: ['812', '813']
stream, leitor 2: ['812', '813']
```

Na fila, o segundo leitor ficou sem nada. No stream, os dois viram tudo. Nenhum está errado: são **trabalhos diferentes**. (Rodado no [emulador](/conceitos/emular-a-aws-no-computador-com-moto-e-localstack).)

## Lado a lado

| | SQS | Kinesis | MSK |
|---|---|---|---|
| Ideia | tarefas | história | história |
| Depois de ler | apaga | fica | fica |
| Guarda por | até 14 dias | até 365 dias | o quanto o disco permitir |
| Ordem | só na fila FIFO, por grupo | por shard | por partição |
| Reler do começo | não | sim | sim |
| Quantos trabalhando juntos | quantos quiser | um por shard, ou mais com as filas do Kinesis | um por partição em cada grupo |
| Mensagem que falha | sai para a [fila de erros](/conceitos/dead-letter-queue-no-sqs) | trava o shard até você tratar | trava a partição até você tratar |
| Tamanho | até 1 MiB | até 10 MiB | 1 MB por padrão, ajustável |
| Parado custa? | não | sim | sim |
| Serve fora da AWS | não | não | **sim**, é Kafka |

A linha da mensagem que falha pesa mais do que parece. Na fila, um pedido com defeito sai do caminho sozinho. No stream, ele segura os de trás.

## Escolher

```ramos
O que acontece com a mensagem?
Uma máquina faz e acabou -> SQS
Vários sistemas reagem ao mesmo fato -> EventBridge ou SNS com SQS
Contas por janela de tempo, ordem e releitura -> Kinesis
O mesmo, e já existe Kafka na empresa -> MSK
Só quero guardar no S3 -> Firehose
```

O segundo caminho é o do [EventBridge](/conceitos/event-bus-e-regras-no-eventbridge) ou do [SNS com SQS](/conceitos/sns-com-sqs-um-para-muitos). O último é o do [Firehose](/conceitos/amazon-data-firehose).

## Kinesis ou MSK

Os dois fazem quase a mesma coisa. O que costuma decidir:

- **Quem opera**: no Kinesis sob demanda, não há máquina. No MSK, há tópico, partição, versão e disco para alguém entender.
- **O que já existe**: conectores, bibliotecas e gente que sabe Kafka valem mais do que qualquer tabela.
- **Sair da AWS um dia**: programa de Kafka roda em outro lugar sem mudar.
- **Volume alto e constante**: a máquina fixa do MSK começa a compensar. Faça a conta com os preços do dia.

## Quanto custa o mais barato

Para 10 milhões de pedidos por mês, com três chamadas em cada um (enviar, receber e apagar):

```text Conta do mês com SQS
SQS Standard, chamadas  30.000.000 chamadas  US$     12,00
----------------------------------------------------------
Total do mês                                 US$     12,00
```

Com lotes de dez, as chamadas caem para um décimo. Três máquinas de Kafka, paradas, já passam disso. Preços de São Paulo em 1º de janeiro de 2027, e eles mudam.

> [!atencao] Stream porque é moderno
>
> O time escolhe Kafka para mandar e-mail de confirmação. Precisa então criar partições, grupos, um controle de repetição e uma fila de erros feita em casa, que são as coisas que o SQS já traz. Pergunte: **alguém vai reler isto?** Se a resposta for não, é fila.
