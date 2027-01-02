> [!definicao]
>
> A Lambda lê filas e *streams* em **lotes**: chama a função uma vez com vários itens. Isso barateia e acelera. Também cria uma dúvida: se 1 item de 10 falha, o que acontece com os outros 9? A resposta muda entre [SQS comum](/conceitos/filas-standard-e-fifo-no-sqs), SQS FIFO e stream.

> [!analogia] A dúzia com um ovo quebrado
>
> Chega uma dúzia de ovos, e um veio quebrado. Devolver **a caixa inteira** é pagar frete por onze ovos bons. O certo é guardar os onze e devolver **um**, com um bilhete dizendo qual. Mas, se forem capítulos de uma novela gravados em ordem, faltar o terceiro muda a história do quarto.

```animacao
duzia-de-ovos-aws
```

## O estrago sem o bilhete

Esta conta imita uma fila. Chegam 10 pedidos, e o P5 está torto. Cada mensagem tem direito a 3 tentativas:

```py simular.py
def rodar(avisa_quem_falhou):
    fila, feitos = [f"P{i}" for i in range(1, 11)], []
    for tentativa in (1, 2, 3):
        for p in list(fila):
            if p != "P5":
                feitos.append(p)
            elif not avisa_quem_falhou:
                break                     # exceção: o resto nem roda
        if avisa_quem_falhou:
            fila = ["P5"]                 # só o ruim volta
    return feitos, fila                   # o que sobrou vai para a fila de mortos

for avisa in (False, True):
    feitos, mortos = rodar(avisa)
    print("devolve só o ruim:" if avisa else "devolve o lote:")
    print("  trabalhos feitos:", len(feitos), "| pedidos prontos:", len(set(feitos)))
    print("  fila de mortos:", " ".join(mortos))
```

O resultado:

```text saída
devolve o lote:
  trabalhos feitos: 12 | pedidos prontos: 4
  fila de mortos: P1 P2 P3 P4 P5 P6 P7 P8 P9 P10
devolve só o ruim:
  trabalhos feitos: 9 | pedidos prontos: 9
  fila de mortos: P5
```

No primeiro caso, 4 pedidos foram feitos **três vezes** e, mesmo assim, acabaram na fila de mortos. Outros 5, também bons, nunca rodaram. É a simulação do pior caso: o mesmo lote se repetindo inteiro.

## Com a Powertools

O tratamento à mão está em [erros e novas tentativas](/conceitos/erros-novas-tentativas-e-dlq-na-lambda). A [biblioteca](/conceitos/powertools-for-aws-lambda) faz a mesma coisa com menos lugar para errar:

```py funcao.py
import json
from aws_lambda_powertools.utilities.batch import (
    BatchProcessor, EventType, process_partial_response)

processador = BatchProcessor(event_type=EventType.SQS)

def separar(record):                 # o nome do parâmetro precisa ser este
    pedido = json.loads(record.body)
    if not pedido["itens"]:
        raise ValueError("pedido sem itens")
    print("separado", pedido["id"])

def handler(evento, contexto):
    return process_partial_response(
        event=evento, record_handler=separar, processor=processador, context=contexto)
```

Você escreve a função de **um** item. Ela devolve: pronto. Ela estoura: aquele item volta. Se o parâmetro tiver outro nome, a biblioteca falha em todos os itens com `unexpected keyword argument 'record'`.

```text Três mensagens, e a segunda sem itens
separado P1
separado P3
{"batchItemFailures": [{"itemIdentifier": "m2"}]}
```

Falta uma coisa que todo mundo esquece. O gatilho precisa saber que a resposta **significa algo**:

```bash gatilho.sh
aws lambda create-event-source-mapping --function-name quitanda-separar \
  --event-source-arn arn:aws:sqs:sa-east-1:123456789012:quitanda-pedidos \
  --batch-size 50 --maximum-batching-window-in-seconds 5 \
  --function-response-types ReportBatchItemFailures \
  --query '{lote:BatchSize,espera:MaximumBatchingWindowInSeconds,resposta:FunctionResponseTypes}'
```

```json saída
{
    "lote": 50,
    "espera": 5,
    "resposta": [
        "ReportBatchItemFailures"
    ]
}
```

Sem `ReportBatchItemFailures`, a Lambda **ignora** a lista, dá o lote como certo e **apaga** as mensagens que falharam. É perda silenciosa.

Com falha parcial, a chamada conta como **sucesso** nas métricas. Por isso o alarme fica na [fila de mortos](/conceitos/dead-letter-queue-no-sqs), e não só em `Errors`.

## Fila FIFO: a ordem manda

Em uma [FIFO](/conceitos/filas-standard-e-fifo-no-sqs), as mensagens do mesmo **grupo** andam em ordem. Se o segundo pedido da Ana falha, o terceiro dela não pode passar na frente.

```py fifo.py
from aws_lambda_powertools.utilities.batch import (
    SqsFifoPartialProcessor, process_partial_response)
from funcao import separar

processador = SqsFifoPartialProcessor(skip_group_on_error=True)

def handler(evento, contexto):
    return process_partial_response(
        event=evento, record_handler=separar, processor=processador, context=contexto)
```

```text Ana manda três, e o segundo é ruim; Bia manda um
separado P1
separado P4
{"batchItemFailures": [{"itemIdentifier": "m2"}, {"itemIdentifier": "m3"}]}
```

O pedido da Bia passou, porque é de outro grupo. Da Ana, voltaram o ruim **e o seguinte**. Sem `skip_group_on_error`, o processador para tudo no primeiro erro, e a Bia espera junto.

## Stream: o item que trava

Em [DynamoDB Streams](/conceitos/streams-e-ttl-no-dynamodb) e Kinesis não há "devolver um". A Lambda avança um **marcador**. Se o terceiro falhou, ela volta ao terceiro e repete dali para frente, até o registro vencer. Um item impossível para tudo por um dia inteiro, ou mais.

| Opção do gatilho | O que faz | Ponto de partida |
| --- | --- | --- |
| `MaximumRetryAttempts` | desiste depois de N vezes | 3 a 10; o padrão é sem limite |
| `BisectBatchOnFunctionError` | divide o lote ao meio até isolar o culpado | ligado |
| `MaximumRecordAgeInSeconds` | ignora o que ficou velho | conforme o negócio |
| `OnFailure` | manda o endereço do item para uma fila | sempre |
| `ParallelizationFactor` | lê cada pedaço com até 10 cópias | 1 |

O destino de falha recebe **onde está** o registro, e não o conteúdo, a menos que seja o S3.

## Que tamanho de lote?

Na SQS comum, de 1 a 10.000 itens por lote. Acima de 10, é obrigatório esperar ao menos 1 segundo para juntar (`MaximumBatchingWindowInSeconds`). Na FIFO, o teto é 10. Em qualquer caso, tudo precisa caber em **6 MB**.

```ramos
O que pesa no seu caso?
Cada item demora e alguém espera -> Lote de 1 a 5
Itens rápidos, e milhões deles -> Lote de 100 ou mais, com espera de 1 a 5 segundos
O destino aceita gravar vários de uma vez -> Lote múltiplo do que ele aceita, como 25 no DynamoDB
O lote inteiro não cabe no tempo limite -> Diminua o lote antes de aumentar o tempo
```

O tempo limite da função é para o **lote**. Dez itens de 4 segundos não cabem em 30 segundos.

> [!atencao] Falha parcial não dispensa idempotência
>
> O aviso reduz as repetições, e não acaba com elas. A função pode terminar tudo e morrer antes de responder. Aí o lote inteiro volta, com os bons dentro. Junte as duas proteções, como em [idempotência](/conceitos/idempotencia-em-funcoes-na-lambda).
