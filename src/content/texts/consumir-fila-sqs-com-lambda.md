> [!definicao]
>
> Você liga a fila à [Lambda](/conceitos/gatilhos-da-lambda) e não escreve nenhum código de leitura. Um leitor da própria AWS, o **event source mapping**, puxa as mensagens, junta em **lotes** e chama a sua função. Deu certo? Ele apaga as mensagens. Deu erro? Elas voltam para a fila.

> [!analogia] A esteira do aeroporto
>
> As malas vêm pela **esteira** em grupos. O carregador pega um grupo e põe no avião. Se **uma** mala está com a etiqueta rasgada, ele a separa e leva as outras. O carregador ruim faz diferente: por causa de uma, **devolve o grupo inteiro** para a esteira, e as boas dão a volta de novo.

```animacao
esteira-do-aeroporto-aws
```

## A função

```py consumidor.py
import json

def tratar(event, context):
    falhas = []
    for m in event["Records"]:
        vez = m["attributes"]["ApproximateReceiveCount"]
        try:
            pedido = json.loads(m["body"])
            print(f"separando {pedido['pedido']} (tentativa {vez})")
        except Exception as e:
            print(f"falhou: {m['body']} (tentativa {vez}) {type(e).__name__}")
            falhas.append({"itemIdentifier": m["messageId"]})
    return {"batchItemFailures": falhas}
```

A última linha é a resposta **parcial**: "estas falharam, as outras podem apagar". Ela só vale se a ligação for criada com `ReportBatchItemFailures`.

## A ligação

```bash ligar.sh
aws lambda create-event-source-mapping \
  --function-name separar \
  --event-source-arn arn:aws:sqs:sa-east-1:123456789012:pedidos \
  --batch-size 10 \
  --maximum-batching-window-in-seconds 2 \
  --function-response-types ReportBatchItemFailures \
  --scaling-config MaximumConcurrency=5 \
  --query '[State,BatchSize,ScalingConfig.MaximumConcurrency]' --output text
```

```text saída
Creating	10	5
```

O papel da função precisa de três permissões na fila: `ReceiveMessage`, `DeleteMessage` e `GetQueueAttributes`. A política pronta `AWSLambdaSQSQueueExecutionRole` tem as três.

## Um lote com uma mensagem ruim

A fila foi criada com prazo curto e **duas** tentativas, e com uma [fila de mortos](/conceitos/dead-letter-queue-no-sqs). Mandamos três pedidos bons e um torto:

```bash mandar.sh
URL=$(aws sqs get-queue-url --queue-name pedidos --query QueueUrl --output text)
aws sqs send-message-batch --queue-url $URL --entries '[
  {"Id": "1", "MessageBody": "{\"pedido\": \"P-1\"}"},
  {"Id": "2", "MessageBody": "{\"pedido\": \"P-2\"}"},
  {"Id": "3", "MessageBody": "pedido torto"},
  {"Id": "4", "MessageBody": "{\"pedido\": \"P-4\"}"}
]' >/dev/null
```

```text o que a função escreveu no registro
separando P-1 (tentativa 1)
separando P-2 (tentativa 1)
falhou: pedido torto (tentativa 1) JSONDecodeError
separando P-4 (tentativa 1)
falhou: pedido torto (tentativa 2) JSONDecodeError
na fila de mortos: 1
```

Cada pedido bom foi feito **uma** vez. Só o torto voltou, falhou de novo e foi para a fila de mortos. A função rodou de verdade, em um [emulador](/conceitos/emular-a-aws-no-computador-com-moto-e-localstack).

Sem a resposta parcial, o erro no terceiro faria **os quatro** voltarem, e P-1, P-2 e P-4 sairiam duas vezes.

## Os ajustes

| Ajuste | O que faz | Comece com |
|---|---|---|
| `BatchSize` | quantas mensagens por chamada: até 10.000 na standard, 10 na FIFO | 10 |
| `MaximumBatchingWindowInSeconds` | quanto esperar para encher o lote, até 300 s | 0, ou 5 se puder esperar |
| `MaximumConcurrency` | quantas funções ao mesmo tempo **para esta fila** | o que o banco aguenta |
| prazo da fila | ao menos **6 vezes** o tempo limite da função, mais a janela | 6 × |
| `maxReceiveCount` | ao menos 5, recomenda a AWS | 5 |

Lotes acima de 10 exigem uma janela de pelo menos um segundo.

O leitor começa com cinco lotes ao mesmo tempo e aumenta enquanto houver fila, até **1.250** execuções. Com um banco que aceita cem conexões, isso é um ataque. O `MaximumConcurrency` é o freio.

Não use a [concorrência reservada](/conceitos/concorrencia-reservada-e-provisionada-na-aws) da função como freio: as mensagens são lidas, recusadas e gastam tentativas. Podem acabar na fila de mortos sem **nunca** ter sido tentadas.

## Quanto custa

O leitor pergunta à fila o tempo todo, até com ela vazia, e essas perguntas são cobradas. Um milhão de mensagens, em lotes de dez, com 200 ms e 512 MB:

```text 1 milhão de mensagens em lotes de 10
envio, leitura e remoção  1.200.000 chamadas  US$      0,48
chamadas da função          100.000 chamadas  US$      0,02
Lambda, tempo (ARM)              10.000 GB-s  US$      0,13
-----------------------------------------------------------
Total do mês                                  US$      0,63
```

Com lotes de um, a função seria chamada dez vezes mais.

## Quando não usar

- Trabalho de **mais de meia hora**: a Lambda não alcança. Use [workers no Fargate](/conceitos/workers-na-aws-escalar-pelo-tamanho-da-fila).
- Fluxo **constante e enorme**: um servidor lendo sem parar pode sair mais barato.
- Só para **repassar** a mensagem a outro serviço: o [EventBridge Pipes](/conceitos/eventbridge-pipes) faz isso sem função.

> [!atencao] Devolver a lista vazia por engano
>
> `{"batchItemFailures": []}` quer dizer **"deu tudo certo, apague"**. Se um `try` em volta de tudo engole o erro e devolve a lista vazia, as mensagens somem sem rastro. Um erro que você não esperava deve **subir**: a função falha, e o lote volta.
