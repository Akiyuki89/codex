> [!definicao]
>
> O barramento clássico do EventBridge não guarda nada: o evento passa e some. O **arquivo** (*archive*) grava uma cópia do que passou. A **repetição** (*replay*) pega um pedaço desse arquivo, "ontem, das 14h às 16h", e manda de novo para as regras. É a segunda chance de um sistema que errou.

> [!analogia] O replay do gol
>
> Você foi buscar água e perdeu o gol. Se alguém estava **gravando**, volta-se a fita e o gol acontece de novo na tela. O placar não muda: todo mundo sabe que é **repetição**. O problema é quando alguém liga a TV naquele instante e sai gritando que o time fez **dois**.

```animacao
replay-do-gol-aws
```

## Quando isso salva

- A função de pontos teve um erro das 14h às 16h. Os eventos foram "entregues", e o cálculo saiu errado. Não há o que procurar na [fila de mortos](/conceitos/dead-letter-queue-no-sqs).
- Um sistema **novo** quer começar conhecendo o último mês.
- Você quer testar a versão nova com os eventos reais de ontem.

## Arquivar e repetir

```bash preparar.sh
BARRAMENTO=arn:aws:events:sa-east-1:123456789012:event-bus/loja
aws events create-event-bus --name loja >/dev/null
aws events create-archive --archive-name loja-pedidos \
  --event-source-arn $BARRAMENTO \
  --event-pattern '{"source": ["loja.pedidos"]}' \
  --retention-days 90 --query State --output text
```

```text saída
ENABLED
```

O arquivo só guarda o que passar **daqui para a frente**. O que já foi, foi. Sem `--retention-days`, ele guarda **para sempre**.

Duas regras ouvem o barramento, `pontos` e `recibos`, cada uma com a sua fila. Passam três pedidos, e as duas recebem. Depois, repetimos o período, **sem dizer para qual regra**:

```py repetir.py
import boto3, json, time
from datetime import datetime, timedelta, timezone

events, sqs = boto3.client("events"), boto3.client("sqs")
base = "arn:aws:events:sa-east-1:123456789012"

def quantas(fila):
    url = sqs.get_queue_url(QueueName=fila)["QueueUrl"]
    lidas = sqs.receive_message(QueueUrl=url, MaxNumberOfMessages=10).get("Messages", [])
    for m in lidas:
        sqs.delete_message(QueueUrl=url, ReceiptHandle=m["ReceiptHandle"])
    return sorted(json.loads(m["Body"])["detail"]["pedido"] for m in lidas)

comeco = datetime.now(timezone.utc) - timedelta(minutes=1)
events.put_events(Entries=[{
    "EventBusName": "loja", "Source": "loja.pedidos", "DetailType": "PedidoPago",
    "Detail": json.dumps({"pedido": f"P-{n}"})} for n in (1, 2, 3)])
print("ao vivo    pontos", quantas("pontos"), " recibos", quantas("recibos"))

events.start_replay(
    ReplayName="conserto-dos-pontos",
    EventSourceArn=f"{base}:archive/loja-pedidos",
    EventStartTime=comeco, EventEndTime=datetime.now(timezone.utc) + timedelta(minutes=1),
    Destination={"Arn": f"{base}:event-bus/loja"},
)
time.sleep(1)
print("repetição ", events.describe_replay(ReplayName="conserto-dos-pontos")["State"])
print("de novo    pontos", quantas("pontos"), " recibos", quantas("recibos"))
```

O resultado:

```text saída
ao vivo    pontos ['P-1', 'P-2', 'P-3']  recibos ['P-1', 'P-2', 'P-3']
repetição  COMPLETED
de novo    pontos ['P-1', 'P-2', 'P-3']  recibos ['P-1', 'P-2', 'P-3']
```

Os pontos foram refeitos, e os **recibos também**: três clientes ganharam um segundo e-mail. (Rodou em um [emulador](/conceitos/emular-a-aws-no-computador-com-moto-e-localstack).)

O que evita isso é o `FilterArns`, a lista das regras que devem receber:

```py só para a regra de pontos
Destination={
    "Arn": f"{base}:event-bus/loja",
    "FilterArns": [f"{base}:rule/loja/pontos"],
}
```

O emulador aceita esse campo e o ignora. Por isso, este pedaço fica para a sua conta: ensaie com um período de cinco minutos.

## Como reconhecer uma repetição

Na AWS, o evento repetido chega com um campo a mais: `replay-name`. Dá para usar dos dois lados:

```json uma regra que ignora repetições
{
  "detail-type": ["PedidoPago"],
  "replay-name": [{ "exists": false }]
}
```

É assim que o próprio arquivo evita guardar de novo o que foi repetido. Para envio de e-mail e cobrança, é uma boa trava.

## Limites e cuidados

- Só se repete para o **mesmo** barramento de onde o arquivo veio.
- A ordem **não** é garantida. Um "pedido cancelado" pode chegar antes do "pedido criado".
- O evento demora a entrar no arquivo. A AWS recomenda esperar **10 minutos** antes de repetir.
- A contagem do arquivo (`EventCount`) pode atrasar até 24 horas. Não a use para conferir.
- O formato é o **daquela época**. Repetir eventos de um ano atrás exige que o código de hoje entenda os [campos antigos](/conceitos/contratos-de-evento-que-nao-quebram-na-aws).

## O passo a passo de um conserto

**Duas horas de pontos errados**

```fluxo
Consertar | publique a função corrigida antes de tudo
Desfazer | apague ou marque os pontos errados do período
Conferir | o código aguenta o mesmo pedido duas vezes?
Ensaiar | repita cinco minutos, só naquela regra
Repetir | o período inteiro
```

O segundo passo é o esquecido. Se a função **soma** pontos, e os errados continuam lá, repetir soma por cima.

## Quanto custa

Cobra-se pelo que entra no arquivo, pelo que fica guardado e pelos eventos repetidos, que contam como eventos comuns. A última parte:

```text repetir 2 milhões de eventos
EventBridge, eventos próprios  2.000.000 eventos  US$      2,00
---------------------------------------------------------------
Total do mês                                      US$      2,00
```

O preço do arquivo está na [página oficial](https://aws.amazon.com/eventbridge/pricing/). Para guardar **anos**, mande os eventos ao [S3](/conceitos/o-primeiro-arquivo-no-s3): é bem mais barato, e dá para consultar com SQL.

## Quando não usar

- **Voltar atrás é rotina**, com vários leitores cada um em seu ponto: isso é um [stream](/conceitos/amazon-kinesis-data-streams), ou o barramento novo, onde ele existe.
- **Falhou a entrega**: a fila de mortos guarda só as que falharam, e é mais precisa.
- **Auditoria**: um arquivo que qualquer administrador apaga não é prova. Use o S3 com trava.

> [!atencao] Repetir com a loja aberta
>
> Dois milhões de eventos, soltos de uma vez, disputam as mesmas funções e o mesmo banco com os clientes de agora. Não há como escolher a velocidade. Repita em **fatias** de tempo, fora do pico, e com uma [fila](/conceitos/sns-com-sqs-um-para-muitos) entre o barramento e a função.
