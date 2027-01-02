> [!definicao]
>
> Um **filtro de assinatura** (*filter policy*) é um pedaço de JSON que diz quais mensagens aquele assinante quer. O SNS compara cada mensagem com o filtro **antes** de entregar. O que não combina nem sai do lugar: não gasta fila, nem função, nem código.

> [!analogia] O jornal só com o caderno de esportes
>
> O Davi assina o jornal, mas só lê **esportes**. Receber tudo e jogar fora nove cadernos dá trabalho todo dia. Então ele avisa a distribuidora: "só esportes, por favor". Os outros assinantes nem ficam sabendo. E quem **escreve** o jornal continua escrevendo igual.

```animacao
caderno-de-esportes-aws
```

## Um tópico, dois interessados

Todos os pedidos passam pelo tópico `pedidos`. A entrega só quer os **pagos do Centro**. A Jandira quer saber dos pedidos **acima de R$ 200**.

```json filtro-entrega.json
{
  "situacao": ["pago"],
  "cliente": { "bairro": ["Centro"] }
}
```

```json filtro-grandes.json
{
  "total": [{ "numeric": [">", 200] }]
}
```

```bash criar.sh
TOPICO=$(aws sns create-topic --name pedidos --query TopicArn --output text)

for nome in entrega grandes; do
  aws sqs create-queue --queue-name $nome >/dev/null
  assinatura=$(aws sns subscribe --topic-arn $TOPICO --protocol sqs \
    --notification-endpoint arn:aws:sqs:sa-east-1:123456789012:$nome \
    --attributes RawMessageDelivery=true --query SubscriptionArn --output text)
  aws sns set-subscription-attributes --subscription-arn $assinatura \
    --attribute-name FilterPolicyScope --attribute-value MessageBody
  aws sns set-subscription-attributes --subscription-arn $assinatura \
    --attribute-name FilterPolicy --attribute-value file://filtro-$nome.json
done
```

Publicamos quatro pedidos e olhamos as duas filas:

```py publicar.py
import boto3, json

sns, sqs = boto3.client("sns"), boto3.client("sqs")
topico = "arn:aws:sns:sa-east-1:123456789012:pedidos"
pedidos = [
    {"pedido": "P-1", "situacao": "pago",     "total": 64.9, "cliente": {"bairro": "Centro"}},
    {"pedido": "P-2", "situacao": "pago",     "total": 320,  "cliente": {"bairro": "Vila"}},
    {"pedido": "P-3", "situacao": "esperando", "total": 40,  "cliente": {"bairro": "Centro"}},
    {"pedido": "P-4", "situacao": "pago",     "total": 250,  "cliente": {"bairro": "Centro"}},
]
for p in pedidos:
    sns.publish(TopicArn=topico, Message=json.dumps(p))

for nome in ("entrega", "grandes"):
    url = sqs.get_queue_url(QueueName=nome)["QueueUrl"]
    r = sqs.receive_message(QueueUrl=url, MaxNumberOfMessages=10)
    print(f"{nome:8}", sorted(json.loads(m["Body"])["pedido"] for m in r.get("Messages", [])))
```

```text saída
entrega  ['P-1', 'P-4']
grandes  ['P-2', 'P-4']
```

O P-4 foi para as duas. O P-3 não foi para ninguém, e isso **não é erro**: ele foi aceito, contado e descartado. (Rodou em um [emulador](/conceitos/emular-a-aws-no-computador-com-moto-e-localstack).)

## Atributos ou corpo

| `FilterPolicyScope` | Onde o SNS olha | Cuidado |
|---|---|---|
| `MessageAttributes` (o padrão) | etiquetas mandadas **ao lado** da mensagem | quem publica tem que lembrar de mandar |
| `MessageBody` | o JSON da mensagem, com campos dentro de campos | a mensagem precisa ser JSON válido |

Se você esquecer de trocar para `MessageBody`, o filtro procura etiquetas que não existem e **nada chega**. É a causa mais comum de "assinei e não recebo".

## As comparações

| Filtro | Combina com |
|---|---|
| `["pago", "enviado"]` | um **ou** outro |
| `[{"anything-but": "cancelado"}]` | tudo, menos isso |
| `[{"prefix": "sa-"}]` e `[{"suffix": ".png"}]` | começo ou fim |
| `[{"numeric": [">=", 50, "<", 200]}]` | uma faixa |
| `[{"exists": false}]` | o campo **não** veio |
| `{"$or": [{…}, {…}]}` | um campo ou outro |

Dois campos no mesmo filtro são um **e**: `situacao` tem que ser `pago` **e** o bairro tem que ser `Centro`. Maiúsculas contam: `"Pago"` não é `"pago"`.

## Limites

- até **5 campos** por filtro;
- até **150 combinações**, multiplicando a quantidade de valores de cada campo. Três valores em um e quatro em outro são 12;
- 200 filtros por tópico e 10.000 por conta;
- uma mudança leva **até 15 minutos** para valer em todo lugar. Não mude o filtro no meio de um teste achando que é na hora.

## Ver o que foi filtrado

O SNS publica no [CloudWatch](/conceitos/metricas-do-cloudwatch) quantas mensagens o filtro segurou:

| Métrica | Significa |
|---|---|
| `NumberOfNotificationsFilteredOut` | não combinaram |
| `NumberOfNotificationsFilteredOut-InvalidMessageBody` | o corpo não era JSON válido |
| `NumberOfNotificationsDelivered` | chegaram |

A segunda merece um alarme. Ela quer dizer que alguém mudou o formato da mensagem.

## Custo

O filtro pelos **atributos** não é cobrado à parte. O filtro pelo **corpo** cobra pela quantidade de dados examinados: o valor está na [página de preços](https://aws.amazon.com/sns/pricing/). Com mensagens pequenas, a diferença é mínima. O que você economiza é do outro lado: menos mensagens na fila e menos funções acordando para dizer "não é comigo".

## Quando não usar

Com **dezenas de regras**, ou um filtro que precisa olhar mais de cinco campos, use o [EventBridge](/conceitos/event-bus-e-regras-no-eventbridge). E não crie um tópico por bairro, `pedidos-centro`, `pedidos-vila`: isso obriga quem **publica** a conhecer quem ouve, e era o que se queria evitar.

> [!atencao] O filtro que escondeu o erro
>
> Um programador troca `situacao` por `status` na mensagem. Nenhum erro, nenhuma fila cheia, nenhuma função falhando. A entrega só **para**. Mensagem filtrada é silêncio. Crie um alarme para "nenhum pedido entregue em uma hora" e trate o nome dos campos como um [contrato](/conceitos/contratos-de-evento-que-nao-quebram-na-aws).
