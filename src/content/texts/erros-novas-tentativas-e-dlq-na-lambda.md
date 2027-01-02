> [!definicao]
>
> Uma função [Lambda](/conceitos/gatilhos-da-lambda) falha: o banco piscou, o pedido veio torto, o tempo acabou. A AWS **tenta de novo** sozinha, e as regras mudam conforme o gatilho. O que não der certo no fim pode ir para uma **DLQ** (*dead-letter queue*), uma fila só para olhar depois. Sem ela, o pedido some.

> [!analogia] As cartas devolvidas
>
> O carteiro não achou ninguém. Volta no dia seguinte, e no outro. Na terceira vez, a carta vai para a **caixa de devolvidas**, com a data e o motivo. Ninguém jogou fora. Alguém abre a caixa uma vez por semana, vê que faltava o número da casa, corrige e **manda de novo**. Um correio sem essa caixa simplesmente perde cartas, e ninguém percebe.

```animacao
cartas-devolvidas-aws
```

## As regras por tipo de chamada

| | Tentativas | Intervalo | Onde guardar o que sobrou |
| --- | --- | --- | --- |
| Síncrona | Nenhuma | | Quem chamou decide |
| Assíncrona | 3 ao todo | 1 minuto, depois 2 | **Destino** de falha, na função |
| SQS | Até você mandar parar | O tempo de visibilidade da fila | DLQ, **na fila** |
| DynamoDB Streams e Kinesis | Até o item vencer | Seguidas | Destino, no leitor |

A última linha merece cuidado. Em um *stream* a ordem importa, e um item ruim **trava** os que vêm atrás. Limite as tentativas e ligue a divisão do lote.

## Um lote com um pedido ruim

Chegam três pedidos em um lote. O do meio está quebrado. Se a função der erro, **os três** voltam, e o primeiro é processado duas vezes. A saída é a função responder **quais** falharam:

```py funcao.py
import json

def processar(pedido):
    if not pedido.get("itens"):
        raise ValueError("pedido sem itens")
    print("LOG entregue", pedido["id"])

def handler(evento, contexto):
    falhas = []
    for registro in evento["Records"]:
        try:
            processar(json.loads(registro["body"]))
        except Exception as erro:
            vez = registro["attributes"]["ApproximateReceiveCount"]
            print("LOG falhou na tentativa", vez, "-", erro)
            falhas.append({"itemIdentifier": registro["messageId"]})
    return {"batchItemFailures": falhas}
```

A fila manda para a DLQ depois de duas tentativas:

```json fila.json
{
  "VisibilityTimeout": "3",
  "RedrivePolicy": "{\"deadLetterTargetArn\":\"arn:aws:sqs:sa-east-1:123456789012:pedidos-mortos\",\"maxReceiveCount\":\"2\"}"
}
```

```bash ligar.sh
aws sqs create-queue --queue-name pedidos-mortos >/dev/null
aws sqs create-queue --queue-name pedidos --attributes file://fila.json >/dev/null
aws lambda create-event-source-mapping --function-name quitanda-entregas \
  --event-source-arn arn:aws:sqs:sa-east-1:123456789012:pedidos \
  --batch-size 10 --function-response-types ReportBatchItemFailures \
  --query FunctionResponseTypes --output text
```

```text saída
ReportBatchItemFailures
```

```text O que a função registrou
entregue P1
falhou na tentativa 1 - pedido sem itens
entregue P3
falhou na tentativa 2 - pedido sem itens
na fila de mortos:
{"id":"P2"}
```

P1 e P3 foram entregues **uma vez**. Só o P2 voltou, falhou de novo e parou na fila de mortos. Isso rodou de verdade, em um [emulador](/conceitos/emular-a-aws-no-computador-com-moto-e-localstack).

Três detalhes desse código:

- Uma exceção **fora** do `try` volta o lote inteiro.
- A lista vazia quer dizer "tudo certo". Devolver um `itemIdentifier` errado volta o lote inteiro também.
- O tempo de visibilidade da fila tem de ser maior que o limite da função. A AWS recomenda seis vezes. Com menos, a mensagem reaparece enquanto ainda é processada.

## Chamada assíncrona: o destino

A mesma função, chamada direto, recebe um pedido sem a lista que ela espera e quebra. O registro completo vai para uma fila:

```bash destino.sh
aws lambda put-function-event-invoke-config --function-name quitanda-entregas \
  --maximum-retry-attempts 0 --maximum-event-age-in-seconds 3600 \
  --destination-config '{"OnFailure":
    {"Destination":"arn:aws:sqs:sa-east-1:123456789012:pedidos-mortos"}}' \
  --query MaximumRetryAttempts

aws lambda invoke --function-name quitanda-entregas --invocation-type Event \
  --cli-binary-format raw-in-base64-out --payload '{"id":"P9"}' \
  nada.json --query StatusCode
```

```text saída
0
202
```

O **202** saiu na hora, e a falha veio depois. Quem chamou nunca vai saber, a não ser por este registro:

```json Um trecho do que chegou ao destino
{
  "condition": "RetriesExhausted",
  "requestPayload": {
    "id": "P9"
  },
  "responsePayload": {
    "errorType": "KeyError",
    "errorMessage": "'Records'"
  }
}
```

O destino traz o **pedido e o erro**. A configuração mais antiga, chamada DLQ da função, guarda só o pedido. Prefira o destino. Ele aceita SQS, SNS, EventBridge, outra função e, só para falhas, o S3. O padrão é de 2 novas tentativas. Zeramos para não esperar três minutos.

## Repetir sem estragar

**Uma cobrança que aguenta ser repetida**

```fluxo
Chega o pedido P7 | com um número que não muda entre tentativas
Gravar "P7 em andamento" | só se ainda não existir
Já existia? | responder o resultado guardado e sair
Cobrar | mandando o mesmo número ao banco
Gravar o resultado | com prazo para apagar sozinho
```

A condição "só se ainda não existir" é uma [escrita condicional no DynamoDB](/conceitos/escrita-condicional-e-trava-otimista-no-dynamodb). A biblioteca *Powertools for AWS Lambda* traz isso pronto, junto com o tratamento de lotes.

## Erro que não adianta repetir

Banco fora do ar passa. Pedido sem itens nunca vai passar. Repetir o segundo só gasta. Separe os dois no código: o que é definitivo vai direto para a fila de mortos, com o motivo, e a função responde sucesso.

> [!nao] Uma fila de mortos sem dono é lixo
>
> Crie um [alarme](/conceitos/alarmes-do-cloudwatch) para "há mensagem aqui". Guarde por 14 dias, que é o máximo da SQS. Corrigida a causa, o botão de *redrive* devolve tudo para a fila original.

> [!atencao] O tempo esgotado não passa pelo seu except
>
> Quando estoura o limite, a função é cortada no meio, e o `try` não vê nada. O que já foi gravado, ficou gravado. Por isso a proteção contra repetição é obrigatória, e não um capricho.
