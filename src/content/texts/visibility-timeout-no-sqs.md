> [!definicao]
>
> Quando alguém lê uma mensagem, o SQS não a apaga: ele a **esconde** dos outros por um tempo. Esse tempo é o **visibility timeout**. Se o leitor termina e apaga, acabou. Se o prazo vence antes, a mensagem **reaparece** e outro a recebe. É assim que um trabalho sobrevive a um servidor que morre no meio.

> [!analogia] O livro emprestado da biblioteca
>
> Você retira o livro, e ele **sai da prateleira** por quinze dias. Devolveu lendo tudo? Ótimo. Sumiu? No fim do prazo, a biblioteca põe **outro exemplar** na prateleira, e a próxima pessoa leva. Precisa de mais tempo? **Renove antes de vencer**. Quem renova não perde o livro no meio do capítulo.

```animacao
livro-da-biblioteca-aws
```

## Ver acontecer

Uma fila com prazo de dois segundos, e dois trabalhadores:

```py prazo.py
import boto3, time
sqs = boto3.client("sqs")
url = sqs.create_queue(QueueName="notas", Attributes={"VisibilityTimeout": "2"})["QueueUrl"]
sqs.send_message(QueueUrl=url, MessageBody="nota do P-1042")
inicio = time.time()

def ler(quem):
    r = sqs.receive_message(QueueUrl=url, AttributeNames=["ApproximateReceiveCount"])
    hora = f"{time.time() - inicio:3.1f} s"
    if "Messages" not in r:
        print(hora, quem, "não achou nada"); return None
    m = r["Messages"][0]
    print(hora, quem, "pegou:", m["Body"], "| leitura nº", m["Attributes"]["ApproximateReceiveCount"])
    return m

a = ler("Rui  ")
ler("Carla")
time.sleep(2.2)                      # o Rui demorou mais que o prazo
b = ler("Carla")
```

O resultado:

```text saída
0.0 s Rui   pegou: nota do P-1042 | leitura nº 1
0.0 s Carla não achou nada
2.2 s Carla pegou: nota do P-1042 | leitura nº 2
```

Na segunda linha, a mensagem existia, mas estava **escondida**. Na terceira, o prazo venceu e a Carla recebeu a **mesma** nota. O Rui ainda está trabalhando nela. Se os dois terminarem, o cliente recebe duas notas fiscais. (Medido em um [emulador](/conceitos/emular-a-aws-no-computador-com-moto-e-localstack), que respeita o prazo.)

## Escolher o prazo

| Prazo | O que acontece |
|---|---|
| curto demais | o trabalho é feito duas vezes |
| longo demais | se o servidor morre, a mensagem fica parada até o prazo acabar |

A regra: meça o trabalho **mais demorado** e ponha uma folga. Se o pior caso é 20 segundos, 60 é razoável. Com Lambda, a AWS recomenda ao menos **seis vezes** o tempo limite da função.

```bash
URL=$(aws sqs get-queue-url --queue-name notas --query QueueUrl --output text)
aws sqs set-queue-attributes --queue-url $URL --attributes VisibilityTimeout=60
aws sqs get-queue-attributes --queue-url $URL \
  --attribute-names VisibilityTimeout --query Attributes
```

```json saída
{
    "VisibilityTimeout": "60"
}
```

## Quando o tempo varia muito

Converter um vídeo pode levar dez segundos ou meia hora. Em vez de pôr uma hora para todos, comece curto e **renove** enquanto trabalha:

```py renovar.py
import boto3, threading, time
sqs = boto3.client("sqs")
url = sqs.create_queue(QueueName="videos", Attributes={"VisibilityTimeout": "2"})["QueueUrl"]
sqs.send_message(QueueUrl=url, MessageBody="receita.mp4")

def manter(recibo, fim):
    while not fim.wait(1):                       # a cada segundo, até terminar
        sqs.change_message_visibility(QueueUrl=url, ReceiptHandle=recibo, VisibilityTimeout=2)
        print("  renovado por mais 2 s")

m = sqs.receive_message(QueueUrl=url)["Messages"][0]
fim = threading.Event()
threading.Thread(target=manter, args=(m["ReceiptHandle"], fim)).start()

time.sleep(3.5)                                  # o trabalho demorado
print("outro tentou:", sqs.receive_message(QueueUrl=url).get("Messages", "não achou nada"))
fim.set()
sqs.delete_message(QueueUrl=url, ReceiptHandle=m["ReceiptHandle"])
print("terminado e apagado")
```

O resultado:

```text saída
  renovado por mais 2 s
  renovado por mais 2 s
  renovado por mais 2 s
outro tentou: não achou nada
terminado e apagado
```

O trabalho levou quase o dobro do prazo, e ninguém pegou a mensagem. Se o programa morrer, a renovação morre junto, e em dois segundos outro assume. Na vida real, use 60 segundos de prazo e renove a cada 30.

O teto é de **12 horas**, contadas da **leitura**. Para mais que isso, a fila só dá a partida, e quem acompanha é o [Step Functions](/conceitos/esperar-uma-pessoa-aprovar-no-step-functions).

## Devolver antes da hora

Deu erro e você já sabe que não vai conseguir? Não espere o prazo. Com `VisibilityTimeout=0`, a mensagem volta **na hora**. Com 30, 60 ou 120, você escolhe quando será a próxima tentativa: é um jeito de fazer [espera crescente](/conceitos/retry-com-backoff).

## Duas mensagens iguais mesmo com o prazo certo

Na fila standard, a documentação avisa: o prazo **não garante** entrega única. Uma cópia interna pode ter ficado para trás. É raro. Por isso o prazo diminui as repetições, mas quem **resolve** é o seu código, com um teste "já fiz este pedido?". Veja [idempotência em funções](/conceitos/idempotencia-em-funcoes-na-lambda).

## Onde olhar

| Métrica | Pergunta que responde |
|---|---|
| `ApproximateNumberOfMessagesVisible` | quantas esperam? |
| `ApproximateNumberOfMessagesNotVisible` | quantas estão sendo feitas? |
| `ApproximateAgeOfOldestMessage` | há quanto tempo a mais velha espera? |

A terceira é a melhor para um [alarme](/conceitos/alarmes-do-cloudwatch). "Dez mil mensagens" pode ser normal. "A mais antiga tem duas horas" nunca é.

Renovar é uma chamada a mais, cobrada como qualquer outra.

> [!atencao] Ler dez, trabalhar uma por uma
>
> Você lê um **lote** de dez, com prazo de 30 segundos, e cada uma leva cinco. O relógio das dez começou **junto**. A partir da sétima, o prazo já venceu, e outro servidor está refazendo o trabalho. O prazo precisa cobrir o lote **inteiro**, ou então leia menos por vez.
