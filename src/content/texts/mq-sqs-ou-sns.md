> [!definicao]
>
> Os três levam mensagens, de jeitos diferentes. O **SQS** é uma fila: guarda até **um** leitor fazer o trabalho. O **SNS** é um aviso: entrega a **todos** os inscritos e esquece. O **Amazon MQ** é um servidor RabbitMQ ou ActiveMQ, para quem **já depende** deles. Os dois primeiros não têm servidor nenhum.

> [!analogia] Carta, rádio e telefone fixo
>
> A **carta** fica na caixa até você abrir. O **rádio** fala com a cidade inteira, e quem estava no banho perdeu. O **telefone fixo** da fábrica tem ramais, siga-me e uma telefonista que todos conhecem há vinte anos. Ninguém instala um hoje em uma casa nova. E ninguém arranca o da fábrica só porque é antigo.

```animacao
carta-radio-telefone-aws
```

## Lado a lado

| | SQS | SNS | Amazon MQ |
|---|---|---|---|
| Quantos recebem | um | todos os inscritos | os dois jeitos |
| Guarda a mensagem | até 14 dias | não | enquanto couber |
| Quem age | o leitor **busca** | o SNS **empurra** | o servidor empurra |
| Ordem | no tipo FIFO | no tipo FIFO | dentro da fila |
| Protocolo | API da AWS, HTTPS | API da AWS, HTTPS | AMQP, JMS, MQTT, STOMP |
| Servidor | não há | não há | você escolhe e vigia |
| Parado, custa | nada | nada | as horas ligadas |
| Cresce | sozinho | sozinho | trocando de máquina |
| Roda fora da AWS | não | não | sim, o mesmo programa |

## A decisão

```ramos
O que você tem na mão?
Um sistema que já usa RabbitMQ, ActiveMQ ou JMS -> Amazon MQ
Trabalho para fazer depois, por um tipo de leitor -> SQS
Um fato que vários sistemas querem saber -> SNS na frente, uma SQS para cada um
Muitos tipos de evento, com regras -> EventBridge
Avisar pessoas por SMS ou celular -> SNS
Reler o passado ou milhões por segundo -> Kinesis ou MSK
```

O quarto e o último caso estão em [fila, tópico, barramento ou stream](/conceitos/fila-topico-barramento-ou-stream-na-aws).

## O mesmo aviso, com e sem fila

Este programa publica três pedidos em um tópico com dois ouvintes: um é uma **fila**, e o outro só começa a ouvir **depois** do segundo pedido:

```py guardar.py
import boto3
sns, sqs = boto3.client("sns"), boto3.client("sqs")
topico = sns.create_topic(Name="pedidos")["TopicArn"]

def ouvinte(nome):
    url = sqs.create_queue(QueueName=nome)["QueueUrl"]
    sns.subscribe(TopicArn=topico, Protocol="sqs", Attributes={"RawMessageDelivery": "true"},
                  Endpoint=f"arn:aws:sqs:sa-east-1:123456789012:{nome}")
    return url

def ler(url):
    r = sqs.receive_message(QueueUrl=url, MaxNumberOfMessages=10)
    return sorted(m["Body"] for m in r.get("Messages", []))

estoque = ouvinte("estoque")
sns.publish(TopicArn=topico, Message="P-1")
sns.publish(TopicArn=topico, Message="P-2")
pontos = ouvinte("pontos")                      # chegou atrasado
sns.publish(TopicArn=topico, Message="P-3")

print("estoque, que ficou ocupado até agora:", ler(estoque))
print("pontos, que assinou depois:          ", ler(pontos))
```

O resultado:

```text saída
estoque, que ficou ocupado até agora: ['P-1', 'P-2', 'P-3']
pontos, que assinou depois:           ['P-3']
```

O estoque demorou, e a **fila** guardou tudo. O de pontos perdeu os dois primeiros, porque o **tópico** não guarda. Cada um fez o seu papel. (Saída de um [emulador](/conceitos/emular-a-aws-no-computador-com-moto-e-localstack).)

## O que o RabbitMQ faz e o SQS não

Antes de trocar um pelo outro, procure estes recursos no seu código:

| No RabbitMQ | Sem ele, na AWS |
|---|---|
| roteamento por padrão (`pedidos.*.sp`) | filtro no SNS ou regra no EventBridge |
| prioridade de mensagens | duas filas, e o leitor olha a urgente primeiro |
| resposta a quem pediu (*RPC*) | outra fila para respostas, ou uma chamada direta |
| validade por mensagem | validade da fila inteira, ou conferir a data ao ler |
| o servidor empurra na hora | [long polling](/conceitos/long-polling-lotes-e-custo-da-fila-no-sqs) |

Se a lista deu **zero**, a troca é pequena. Se deu cinco, o [Amazon MQ](/conceitos/rabbitmq-e-activemq-gerenciados-na-aws) pode ser mais barato que a reforma.

## Migrar aos poucos

**Do RabbitMQ para o SQS sem parar**

```fluxo
Mover o servidor | o broker vai para o Amazon MQ, sem mudar código
Escolher uma fila | comece pela menos importante
Escrever nas duas | quem envia manda para o MQ e para o SQS
Trocar o leitor | o novo lê do SQS; compare os resultados
Desligar a velha | e repetir com a próxima
```

O passo de escrever nas duas exige que o trabalho aguente [repetição](/conceitos/idempotencia). Nos dias de troca, ela vai acontecer.

## Quanto custa

Dois milhões de avisos por mês, para três filas, com leitura em lotes de dez:

```text SNS com três filas SQS
SNS, publicações            2.000.000 publicações  US$      1,00
entrada, leitura e remoção     7.200.000 chamadas  US$      2,88
----------------------------------------------------------------
Total do mês                                       US$      3,88
```

Um broker cobra por hora, tenha mensagem ou não. Com volume pequeno, a diferença é grande. Com volume **enorme** e constante, refaça a conta.

> [!atencao] Escolher pelo que o time já sabe
>
> "Aqui todo mundo conhece RabbitMQ" é um argumento real, e só vale se alguém também souber **operar** um às três da manhã. Saber mandar mensagem é uma coisa. Saber por que o cluster bloqueou os envios é outra. Conte as duas antes de decidir.
