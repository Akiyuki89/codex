> [!definicao]
>
> Uma função [Lambda](/conceitos/aws-lambda) não fica ligada esperando. Ela dorme até alguém chamar. Esse alguém é o **gatilho**: um site, um arquivo novo no S3, uma mensagem na fila, um horário. Cada gatilho entrega um **evento**, que é um texto em JSON contando o que aconteceu.

> [!analogia] Campainha, caixa de correio e carteiro
>
> A costureira trabalha em casa. Se tocam a **campainha**, a pessoa fica na porta esperando a resposta. Se deixam um **bilhete na caixa**, vão embora, e ela lê quando puder. E há a encomenda grande: **ela mesma vai** ao depósito, todo dia, e traz dez peças de uma vez. O trabalho é igual. Muda quem espera, e quem volta se der errado.

```animacao
campainha-e-bilhete-aws
```

## As três formas

| | Síncrona | Assíncrona | Por leitura |
| --- | --- | --- | --- |
| Quem usa | [API Gateway](/conceitos/rest-api-http-api-e-websocket-api-no-api-gateway), URL de função, a CLI | S3, [SNS](/conceitos/topicos-e-assinaturas-no-sns), EventBridge | SQS, DynamoDB Streams, Kinesis, Kafka |
| Quem chama recebe | A resposta da função | Só "anotado", código 202 | Ninguém espera |
| Tamanho máximo | 6 MB | 1 MB | O lote, até 6 MB |
| Se falhar | Quem chamou decide | A Lambda tenta mais 2 vezes | A mensagem volta para a fila |
| Itens por chamada | 1 | 1 | Vários |

A terceira forma tem um nome que assusta, *event source mapping*. É um leitor que a AWS mantém: ele olha a fila sem parar, junta um lote e chama a sua função.

## Os três, funcionando

Esta função só conta como foi chamada:

```py funcao.py
def quem_chamou(evento):
    if "Records" in evento:
        primeiro = evento["Records"][0]
        if primeiro["eventSource"] == "aws:s3":
            return f"S3: chegou {primeiro['s3']['object']['key']}"
        return f"fila: lote com {len(evento['Records'])} mensagem(ns)"
    return f"chamada direta: {evento}"

def handler(evento, contexto):
    texto = quem_chamou(evento)
    print("OLHA:", texto)
    return texto
```

```bash ligar.sh
F=quitanda-gatilhos
ARN=arn:aws:lambda:sa-east-1:123456789012:function:$F

# 1. o S3 precisa de licença para chamar, e de uma regra dizendo quando
aws lambda add-permission --function-name $F --statement-id fotos \
  --action lambda:InvokeFunction --principal s3.amazonaws.com \
  --source-arn arn:aws:s3:::quitanda-fotos-gat \
  --source-account 123456789012 >/dev/null
aws s3api put-bucket-notification-configuration --bucket quitanda-fotos-gat \
  --notification-configuration '{"LambdaFunctionConfigurations":[{
    "LambdaFunctionArn":"'$ARN'",
    "Events":["s3:ObjectCreated:*"],
    "Filter":{"Key":{"FilterRules":[{"Name":"prefix","Value":"originais/"}]}}}]}'

# 2. da fila, é a Lambda que lê
aws lambda create-event-source-mapping --function-name $F \
  --event-source-arn arn:aws:sqs:sa-east-1:123456789012:quitanda-pedidos \
  --batch-size 10 --query BatchSize --output text
```

```text saída
10
```

Agora uma chamada de cada tipo, e o que a função registrou:

```text registros da função
OLHA: chamada direta: {'cliente': 'Ana'}
OLHA: S3: chegou originais/manga.jpg
OLHA: fila: lote com 3 mensagem(ns)
```

A função rodou de verdade, em um [emulador local](/conceitos/emular-a-aws-no-computador-com-moto-e-localstack). Na AWS, o corpo do evento é o mesmo. O S3 costuma levar alguns segundos para avisar.

## As duas permissões

```ramos
Quem precisa de licença?
S3, API Gateway ou EventBridge chama a função -> A função autoriza, com add-permission
A Lambda lê a fila ou o stream -> O papel da função precisa de ReceiveMessage e DeleteMessage
A função grava no DynamoDB -> O papel da função
```

O `--source-account` da licença importa. Nome de bucket é único no mundo. Se o seu for apagado, outra pessoa pode criar um igual, e ele ainda teria licença para chamar a sua função.

## O laço que queima dinheiro

A função é chamada quando chega uma foto. Ela gera a miniatura e grava… **no mesmo bucket, no mesmo lugar**. A miniatura é uma foto que chegou. A função é chamada de novo, para sempre.

**O laço**

```fluxo
Foto chega em originais/ | o S3 chama a função
A função grava em originais/ | chegou outra foto
O S3 chama de novo | e de novo, milhares por minuto
```

A Lambda detecta alguns desses laços, entre ela, SQS, SNS e S3, e os interrompe depois de umas 16 voltas. Não conte só com isso. Grave em **outro bucket**, ou use o filtro por pasta, como no exemplo. E tenha um [alerta de custo](/conceitos/alertas-de-custo-com-aws-budgets).

Se já está acontecendo, pare a função agora:

```bash
aws lambda put-function-concurrency --function-name quitanda-miniaturas \
  --reserved-concurrent-executions 0
```

## Ajustes da leitura em lote

| Opção | O que faz |
| --- | --- |
| `BatchSize` | Itens por chamada. Lote maior, menos chamadas |
| `MaximumBatchingWindowInSeconds` | Espera até N segundos para encher o lote |
| `MaximumConcurrency`, na SQS | Quantas cópias no máximo leem esta fila. Protege o banco |
| `FilterCriteria` | Só chama para itens que combinam. O resto nem é cobrado |
| `ReportBatchItemFailures` | Só os itens ruins [voltam para a fila](/conceitos/erros-novas-tentativas-e-dlq-na-lambda) |

Um milhão de mensagens, uma por chamada e dez por chamada, em uma função de 512 MB que gasta 60 ms no primeiro caso e 150 ms no segundo:

```text Uma por vez
Lambda, chamadas     1.000.000 chamadas  US$      0,20
Lambda, tempo (ARM)         30.000 GB-s  US$      0,40
------------------------------------------------------
Total do mês                             US$      0,60
```

```text Lotes de dez
Lambda, chamadas     100.000 chamadas  US$      0,02
Lambda, tempo (ARM)        7.500 GB-s  US$      0,10
----------------------------------------------------
Total do mês                           US$      0,12
```

Preços de São Paulo em 1º de janeiro de 2027, sem contar a franquia gratuita.

> [!nao] O mesmo evento pode chegar duas vezes
>
> S3, SNS, SQS e EventBridge prometem entregar **pelo menos** uma vez. Cobrar o cartão duas vezes é culpa da função que não conferiu. Guarde o número do evento já processado, com um prazo para apagar.

> [!atencao] Evento copiado de blog engana
>
> Os formatos mudam em detalhes, como a chave do objeto com `+` no lugar do espaço. Imprima um evento real, salve em um arquivo e use nos seus testes.
