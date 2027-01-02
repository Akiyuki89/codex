> [!definicao]
>
> O **Amazon SQS** (*Simple Queue Service*) é uma **fila de mensagens**. Um programa deixa um recado na fila e segue a vida. Outro pega quando puder, faz o trabalho e apaga o recado. Os dois não precisam estar ligados ao mesmo tempo, nem andar na mesma velocidade. Há dois tipos: **standard** e **FIFO**.

> [!analogia] O balde de pedidos e a fila da padaria
>
> No bar cheio, os pedidos caem num **balde** de papeizinhos. Cinco garçons pegam ao mesmo tempo, rápido, mas sem ordem certa. Na **padaria**, cada um tem uma senha: a 14 só sai depois da 13. É justo e organizado. E é mais lento, porque alguém sempre espera a vez.

```animacao
balde-e-padaria-aws
```

## O problema que ela resolve

Na sexta às 18h entram 300 pedidos em um minuto. Gerar a nota fiscal de cada um leva dois segundos. Sem fila, o site trava tentando fazer tudo na hora. Com fila, o site responde "recebido" em poucos milissegundos, e as notas saem nos minutos seguintes.

A fila é um **amortecedor**: o pico vira espera, e não erro.

## Mandar, ler, apagar

```bash
URL=$(aws sqs create-queue --queue-name notas --query QueueUrl --output text)

aws sqs send-message --queue-url $URL --message-body '{"pedido": "P-1042"}' >/dev/null

aws sqs receive-message --queue-url $URL > recado.json
python3 -c "
import json
m = json.load(open('recado.json'))['Messages'][0]
print('corpo: ', m['Body'])
print('recibo:', m['ReceiptHandle'][:24] + '…')"

aws sqs delete-message --queue-url $URL \
  --receipt-handle "$(python3 -c "import json; print(json.load(open('recado.json'))['Messages'][0]['ReceiptHandle'])")"
aws sqs receive-message --queue-url $URL && echo "fila vazia"
```

```text saída
corpo:  {"pedido": "P-1042"}
recibo: wjitvqzsalyabqzktfzjwevt…
fila vazia
```

O terceiro passo é o que surpreende: **ler não apaga**. A mensagem fica escondida por um tempo, esperando o "terminei". Se ele não vem, ela volta. Isso está em [visibility timeout](/conceitos/visibility-timeout-no-sqs).

O **recibo** (*receipt handle*) é o comprovante daquela leitura. É ele que se usa para apagar, e não o número da mensagem. (Saída de um [emulador](/conceitos/emular-a-aws-no-computador-com-moto-e-localstack).)

## Os dois tipos

| | Standard | FIFO |
|---|---|---|
| Ordem | a melhor possível, sem promessa | garantida **dentro do grupo** |
| Entrega | uma vez ou mais | sem repetição em uma janela de 5 minutos |
| Velocidade | praticamente sem limite | 300 chamadas por segundo, mais com lotes ou no modo de alta vazão |
| Nome | livre | termina em `.fifo` |
| Preço por pedido | menor | um pouco maior |
| Direto do SNS | tópico padrão ou FIFO | só de tópico FIFO |

Não dá para transformar uma na outra. É preciso criar outra fila e mudar os programas.

## FIFO na prática: grupos

```py caixa.py
import boto3
sqs = boto3.client("sqs")
url = sqs.create_queue(QueueName="conta.fifo", Attributes={"FifoQueue": "true"})["QueueUrl"]

def mandar(cliente, acao, numero):
    sqs.send_message(QueueUrl=url, MessageBody=f"{cliente}: {acao}",
                     MessageGroupId=cliente,                     # a fila de quem?
                     MessageDeduplicationId=f"{cliente}-{numero}")  # já mandei este?

mandar("ana", "depositar 100", 1)
mandar("ana", "sacar 80", 2)
mandar("bento", "sacar 10", 1)
mandar("ana", "sacar 80", 2)        # o site tentou de novo por causa da rede

for m in sqs.receive_message(QueueUrl=url, MaxNumberOfMessages=10)["Messages"]:
    print(m["Body"])
```

O resultado:

```text saída
ana: depositar 100
ana: sacar 80
bento: sacar 10
```

Foram **quatro** envios e **três** mensagens. A repetição tinha o mesmo `MessageDeduplicationId` e foi descartada.

O `MessageGroupId` é a chave do bom uso. A ordem vale **dentro** do grupo: o depósito da Ana vem antes do saque da Ana. O Bento não espera por ela. Com um grupo só para todos, a fila inteira anda em fila indiana.

Esquecer o grupo dá erro na hora:

```bash
aws sqs send-message --message-body "ana: sacar 5" \
  --queue-url $(aws sqs get-queue-url --queue-name conta.fifo --query QueueUrl --output text)
```

```text saída

aws: [ERROR]: An error occurred (MissingParameter) when calling the SendMessage operation: The request must contain the parameter MessageGroupId.
```

## "Sem repetição" tem um porém

A janela é de **5 minutos**. O mesmo envio, seis minutos depois, entra de novo. E se o seu programa processa, mas cai **antes de apagar**, a mensagem volta mesmo na FIFO.

Por isso, com os dois tipos, o trabalho precisa aguentar ser feito duas vezes. Veja [idempotência](/conceitos/idempotencia).

## Números

| Limite | Valor |
|---|---|
| Tamanho da mensagem | até **1 MB** |
| Mensagens por leitura ou envio em lote | 10 |
| Guardar | de 1 minuto a **14 dias**; o padrão é **4 dias** |
| Atrasar a primeira entrega | até 15 minutos |
| Mensagens esperando | sem limite |
| Sendo processadas ao mesmo tempo | cerca de 120 mil |

Arquivos grandes não vão na fila: guarde no [S3](/conceitos/o-primeiro-arquivo-no-s3) e mande o **endereço**.

Os quatro dias de padrão pegam gente em feriado prolongado. Ponha 14: não custa nada a mais.

```text 1 milhão de mensagens por mês, com envio, leitura e remoção
SQS Standard, chamadas  3.000.000 chamadas  US$      1,20
---------------------------------------------------------
Total do mês                                US$      1,20
```

```text a mesma conta em FIFO
SQS FIFO, chamadas  3.000.000 chamadas  US$      1,50
-----------------------------------------------------
Total do mês                            US$      1,50
```

Cada 64 KB conta como um pedido. O primeiro milhão de pedidos de cada mês é gratuito e não foi descontado.

## Quando não usar

- **Vários sistemas querem a mesma mensagem.** A fila entrega a um. Ponha um [tópico na frente](/conceitos/sns-com-sqs-um-para-muitos).
- **Reler o passado.** Apagou, acabou. Para isso existem os [streams](/conceitos/kinesis-msk-ou-sqs).
- **Alguém está esperando a resposta na tela.** Chame direto.

```ramos
Standard ou FIFO?
A ordem não muda o resultado -> standard
Fazer duas vezes não faz mal, ou eu confiro -> standard
Saldo, estoque ou etapas de um mesmo pedido -> FIFO, com um grupo por conta ou pedido
Não sei -> standard, com idempotência
```

> [!atencao] FIFO por via das dúvidas
>
> "Ordem é sempre bom" leva a uma FIFO com **um grupo só**. Uma mensagem com erro trava **todas** as que vêm atrás dela, até esgotar as tentativas. O grupo é a unidade do engarrafamento: use o menor que faça sentido, como o número do pedido.
