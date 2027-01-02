> [!definicao]
>
> O DynamoDB cobra por **unidades** de leitura e de gravação. No modo **sob demanda**, você paga as que usar. No modo **provisionado**, reserva tantas por segundo e paga a reserva, usando ou não. Dá para trocar depois.

> [!analogia] A van contratada e o frete avulso
>
> O **frete avulso** cobra por entrega: dia parado, zero. A **van contratada** custa o mesmo todo mês e leva até vinte caixas por hora. Com entregas o dia inteiro, a van sai mais barata. Mas se aparecerem trinta caixas de uma vez, dez ficam na calçada. E van parada no quintal também se paga.

```animacao
van-ou-frete-aws
```

## Contar unidades

A conta arredonda **para cima**, item por item:

| Operação | Tamanho que uma unidade cobre |
|---|---|
| Gravação | 1 KB |
| Leitura consistente | 4 KB |
| Leitura eventual (o padrão) | 8 KB |
| Gravação em transação | 1 KB, cobrada em dobro |
| Leitura em transação | 4 KB, cobrada em dobro |

Um item com 1.100 bytes custa **duas** gravações. Os nomes dos campos entram no tamanho: `endereco_completo_de_entrega` repetido em 50 milhões de itens é dinheiro. Conferindo com o motor de testes da AWS:

```py unidades.py
import boto3

d = boto3.client("dynamodb")
d.create_table(TableName="medidas", BillingMode="PAY_PER_REQUEST",
    AttributeDefinitions=[{"AttributeName": "id", "AttributeType": "S"}],
    KeySchema=[{"AttributeName": "id", "KeyType": "HASH"}])

def item(tamanho):
    return {"id": {"S": "a"}, "t": {"S": "x" * (tamanho - 4)}}

def gasto(resposta):
    c = resposta["ConsumedCapacity"]
    return (c[0] if isinstance(c, list) else c)["CapacityUnits"]

for tamanho in (300, 1024, 1100, 5000):
    g = gasto(d.put_item(TableName="medidas", Item=item(tamanho), ReturnConsumedCapacity="TOTAL"))
    e = gasto(d.get_item(TableName="medidas", Key={"id": {"S": "a"}}, ReturnConsumedCapacity="TOTAL"))
    f = gasto(d.get_item(TableName="medidas", Key={"id": {"S": "a"}}, ConsistentRead=True, ReturnConsumedCapacity="TOTAL"))
    t = gasto(d.transact_write_items(TransactItems=[{"Put": {"TableName": "medidas", "Item": item(tamanho)}}], ReturnConsumedCapacity="TOTAL"))
    print(f"{tamanho:5} bytes   gravar {g:.0f}   na transação {t:.0f}   ler {e:.1f}   ler consistente {f:.0f}")
```

O resultado:

```text saída
  300 bytes   gravar 1   na transação 2   ler 0.5   ler consistente 1
 1024 bytes   gravar 1   na transação 2   ler 0.5   ler consistente 1
 1100 bytes   gravar 2   na transação 4   ler 0.5   ler consistente 1
 5000 bytes   gravar 5   na transação 10   ler 1.0   ler consistente 2
```

## Sob demanda

Nada para configurar. Uma tabela nova já aguenta **4.000 gravações e 12.000 leituras por segundo**, e depois até o **dobro do maior pico** que já teve. O que passa do dobro em menos de 30 minutos pode ser recusado.

```text A quitanda: 2 milhões de gravações e 20 milhões de leituras no mês
DynamoDB, escritas   2.000.000 escritas  US$      1,88
DynamoDB, leituras  10.000.000 leituras  US$      1,88
DynamoDB, guardar                 10 GB  US$      3,75
------------------------------------------------------
Total do mês                             US$      7,50
```

As leituras entram pela metade porque são eventuais e cada item tem menos de 4 KB.

Há um freio de segurança que quase ninguém liga: um **máximo** por tabela. Um laço infinito no código deixa de virar uma fatura de quatro dígitos.

```bash
aws dynamodb create-table --table-name pedidos --billing-mode PAY_PER_REQUEST \
  --attribute-definitions AttributeName=id,AttributeType=S --key-schema AttributeName=id,KeyType=HASH \
  --on-demand-throughput MaxReadRequestUnits=2000,MaxWriteRequestUnits=500
```

## Provisionada

Você declara unidades **por segundo**. Para 50 gravações por segundo de itens de 1,5 KB, são 50 × 2 = **100 WCU**. Para 200 leituras eventuais por segundo de itens de 3 KB, são 200 × 0,5 = **100 RCU**.

O *auto scaling* sobe e desce a reserva para manter um uso alvo, como 70%. Ele reage em minutos, e não em segundos. Para o soluço curto, existe uma folga: o DynamoDB guarda até **5 minutos** de capacidade que sobrou.

Este modo tem 25 WCU e 25 RCU **sempre gratuitas** por mês, além de 25 GB. O preço da unidade-hora não está na nossa calculadora: veja a [página oficial](https://aws.amazon.com/dynamodb/pricing/provisioned/).

## Qual dos dois

```ramos
Como é o movimento?
Não sei, o sistema é novo -> Sob demanda
Sobe e desce sem aviso -> Sob demanda
Quase zero à noite e em fins de semana -> Sob demanda
Alto e parecido, 24 horas por dia -> Provisionada, com auto scaling
Um projeto de estudo, minúsculo -> Provisionada, dentro do gratuito
```

Da provisionada para a sob demanda, dá para trocar até **quatro vezes** em 24 horas. No sentido contrário, a qualquer momento.

## Antes de um pico com hora marcada

Uma tabela nova às 20h de uma promoção aguenta 4.000 gravações por segundo, e não 40.000. Desde 2024 dá para **aquecer** antes, com o parâmetro `--warm-throughput`, pagando uma vez por isso. A sequência da promoção está em [aguentar a Black Friday](/conceitos/loja-na-aws-aguentar-a-black-friday).

> [!atencao] "Está recusando, vou aumentar a capacidade"
>
> Se **uma** chave recebe quase tudo, a partição dela bate no teto de 1.000 gravações por segundo, e dobrar a tabela não muda nada. Veja no CloudWatch se o consumo total está longe do limite. Se estiver, o problema é a [chave](/conceitos/particao-quente-e-como-espalhar-no-dynamodb).
