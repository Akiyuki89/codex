> [!definicao]
>
> O SQS cobra por **chamada**, e não por mensagem. Perguntar "tem algo?" para uma fila vazia custa o mesmo que receber dez recados. Duas mudanças resolvem: o **long polling**, em que a pergunta **espera** a resposta por até 20 segundos, e os **lotes**, em que uma chamada leva até dez mensagens.

> [!analogia] "Já chegou?"
>
> No banco de trás, a criança pergunta **"já chegou?"** a cada dez segundos. Em duas horas são mais de setecentas perguntas, todas com a mesma resposta. A irmã faz diferente: **"me avisa quando chegar"**. Uma pergunta só. As duas sabem na mesma hora. Uma delas cansou o motorista.

```animacao
ja-chegou-aws
```

## Curta e longa

```py esperar.py
import boto3, threading, time
sqs = boto3.client("sqs")
url = sqs.create_queue(QueueName="notas")["QueueUrl"]

def medir(nome, espera):
    chamadas, t = 0, time.time()
    threading.Timer(3, lambda: sqs.send_message(QueueUrl=url, MessageBody="nota")).start()
    while True:
        chamadas += 1
        r = sqs.receive_message(QueueUrl=url, WaitTimeSeconds=espera)
        if "Messages" in r: break
        if espera == 0: time.sleep(0.1)
    print(f"{nome}: {chamadas:3} chamada(s), achou aos {time.time() - t:.1f} s")
    sqs.delete_message(QueueUrl=url, ReceiptHandle=r["Messages"][0]["ReceiptHandle"])

medir("pergunta curta", 0)
medir("pergunta longa", 20)
```

O resultado:

```text saída
pergunta curta:  28 chamada(s), achou aos 3.1 s
pergunta longa:   1 chamada(s), achou aos 3.0 s
```

A mensagem chegou aos três segundos nos dois casos, e os dois a viram na hora. Um gastou uma chamada. O outro, dezenas. (Medido em um [emulador](/conceitos/emular-a-aws-no-computador-com-moto-e-localstack).)

A pergunta **longa** não atrasa nada: assim que há mensagem, ela volta.

E a curta tem outro defeito. Ela olha só **parte** dos servidores da fila e pode responder "vazia" com mensagens lá dentro. A longa olha todos.

## Ligar para todo mundo

Dá para deixar como padrão da fila, sem mexer nos programas:

```bash
URL=$(aws sqs get-queue-url --queue-name notas --query QueueUrl --output text)
aws sqs set-queue-attributes --queue-url $URL \
  --attributes ReceiveMessageWaitTimeSeconds=20
aws sqs get-queue-attributes --queue-url $URL \
  --attribute-names ReceiveMessageWaitTimeSeconds --query Attributes
```

```json saída
{
    "ReceiveMessageWaitTimeSeconds": "20"
}
```

O programa precisa de um tempo limite de rede **maior** que 20 segundos. Senão, ele desiste antes da resposta e a mensagem fica escondida até o [prazo](/conceitos/visibility-timeout-no-sqs) vencer.

## A conta da fila vazia

Três servidores perguntando dez vezes por segundo, o mês todo, a uma fila **sem nada**:

```text pergunta curta, 10 por segundo, 3 servidores
SQS Standard, chamadas  77.760.000 chamadas  US$     31,10
----------------------------------------------------------
Total do mês                                 US$     31,10
```

```text pergunta longa, 1 a cada 20 segundos, 3 servidores
SQS Standard, chamadas  388.800 chamadas  US$      0,16
-------------------------------------------------------
Total do mês                              US$      0,16
```

A primeira linha é dinheiro pago para ouvir "não".

## A conta dos lotes

Dez milhões de mensagens por mês. Cada uma precisa ser posta, lida e apagada:

```text uma por uma
SQS Standard, chamadas  30.000.000 chamadas  US$     12,00
----------------------------------------------------------
Total do mês                                 US$     12,00
```

```text em lotes de dez
SQS Standard, chamadas  3.000.000 chamadas  US$      1,20
---------------------------------------------------------
Total do mês                                US$      1,20
```

Todas as três ações têm versão em lote:

```py lote.py
import boto3
sqs = boto3.client("sqs")
url = sqs.get_queue_url(QueueName="notas")["QueueUrl"]

pedidos = [f"P-{n}" for n in range(1, 26)]
for i in range(0, len(pedidos), 10):
    r = sqs.send_message_batch(QueueUrl=url, Entries=[
        {"Id": str(n), "MessageBody": p} for n, p in enumerate(pedidos[i:i + 10])])
    for f in r.get("Failed", []):
        print("não entrou:", f["Id"], f["Message"])     # confira sempre

lidas = chamadas = 0
while True:
    r = sqs.receive_message(QueueUrl=url, MaxNumberOfMessages=10, WaitTimeSeconds=1)
    chamadas += 1
    if "Messages" not in r: break
    lidas += len(r["Messages"])
    sqs.delete_message_batch(QueueUrl=url, Entries=[
        {"Id": str(n), "ReceiptHandle": m["ReceiptHandle"]} for n, m in enumerate(r["Messages"])])
print(f"{lidas} mensagens em {chamadas} leituras (a última, vazia)")
```

O resultado:

```text saída
25 mensagens em 4 leituras (a última, vazia)
```

O lote pode dar certo **em parte**. A chamada responde 200, e três das dez falharam. Quem não olha o `Failed` perde mensagens em silêncio.

`MaxNumberOfMessages=10` é o **máximo**. Com a fila quase vazia, vêm duas ou três, e é normal.

## O tamanho também conta

| Mensagem | Conta como |
|---|---|
| até 64 KB | 1 pedido |
| 65 KB | 2 |
| 256 KB | 4 |
| 1 MB | 16 |

No lote, vale a **soma**: dez mensagens de 1 KB são um pedido. O lote inteiro também não passa de 1 MB.

## Lista de economia

1. Long polling de 20 segundos em toda fila.
2. Lotes de dez para ler, apagar e, quando der, enviar.
3. Mensagem pequena: o número do pedido, e não o pedido com a foto.
4. Menos servidores perguntando quando a fila está vazia. Veja [escalar pelo tamanho da fila](/conceitos/workers-na-aws-escalar-pelo-tamanho-da-fila).

E depois disso, pare. Com poucos milhões de mensagens, a conta é menor que um café, e o tempo da equipe não é.

> [!atencao] Uma thread para dez filas
>
> Com long polling, a chamada fica **presa** por até 20 segundos. Um programa que lê dez filas em sequência, na mesma linha de execução, pode levar mais de três minutos para dar a volta. Use uma por fila, ou deixe a [Lambda](/conceitos/consumir-fila-sqs-com-lambda) cuidar disso.
