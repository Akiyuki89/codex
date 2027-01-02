> [!definicao]
>
> O **DynamoDB Streams** é um diário da tabela: cada item criado, mudado ou apagado vira um registro, guardado por **24 horas**, que um programa pode ler. O **TTL** (tempo de vida) é um campo com a data de validade: passada a data, o DynamoDB apaga o item **de graça**.

> [!analogia] O caderno de movimentação e o iogurte
>
> Na câmara fria há um **caderno**: "entrou caixa 12", "a 9 mudou de prateleira", "saiu a 4". Quem cuida das compras lê o caderno, sem vigiar a porta. E cada pote tem a **data de validade**. À noite, alguém passa e joga fora os vencidos. Até ele passar, o pote vencido **ainda está na prateleira**: olhe a data.

```animacao
caderno-e-iogurte-aws
```

## Ligar o diário

```bash tabela.sh
aws dynamodb create-table --table-name carrinhos --billing-mode PAY_PER_REQUEST \
  --attribute-definitions AttributeName=cliente,AttributeType=S \
  --key-schema AttributeName=cliente,KeyType=HASH \
  --stream-specification StreamEnabled=true,StreamViewType=NEW_AND_OLD_IMAGES > /dev/null

aws dynamodb update-time-to-live --table-name carrinhos \
  --time-to-live-specification Enabled=true,AttributeName=expira_em > /dev/null
```

`StreamViewType` decide o que vai no registro: só a chave (`KEYS_ONLY`), como ficou (`NEW_IMAGE`), como era (`OLD_IMAGE`) ou os dois. Não dá para mudar depois sem desligar e ligar. Peça os **dois**.

## Mexer e ler

```py movimentar.py
import time
import boto3

carrinhos = boto3.resource("dynamodb").Table("carrinhos")
carrinhos.put_item(Item={"cliente": "ana", "itens": ["manga"], "expira_em": int(time.time()) + 30 * 86400})
carrinhos.update_item(Key={"cliente": "ana"}, UpdateExpression="SET itens = :i",
                      ExpressionAttributeValues={":i": ["manga", "uva"]})
carrinhos.put_item(Item={"cliente": "ana", "itens": ["manga", "uva"], "expira_em": carrinhos.get_item(Key={"cliente": "ana"})["Item"]["expira_em"]})
carrinhos.delete_item(Key={"cliente": "ana"})
```

```py diario.py
import boto3

d = boto3.client("dynamodb")
s = boto3.client("dynamodbstreams")
diario = d.describe_table(TableName="carrinhos")["Table"]["LatestStreamArn"]

def resumo(imagem):
    return [i["S"] for i in imagem["itens"]["L"]] if imagem else "-"

for pedaco in s.describe_stream(StreamArn=diario)["StreamDescription"]["Shards"]:
    ponteiro = s.get_shard_iterator(StreamArn=diario, ShardId=pedaco["ShardId"],
                                    ShardIteratorType="TRIM_HORIZON")["ShardIterator"]
    for r in s.get_records(ShardIterator=ponteiro)["Records"]:
        m = r["dynamodb"]
        print(f"{r['eventName']:7} antes: {resumo(m.get('OldImage'))}  depois: {resumo(m.get('NewImage'))}")
```

```text saída
INSERT  antes: -  depois: ['manga']
MODIFY  antes: ['manga']  depois: ['manga', 'uva']
REMOVE  antes: ['manga', 'uva']  depois: -
```

Foram quatro comandos e **três** registros. O terceiro comando gravou exatamente o mesmo conteúdo, e o DynamoDB não registrou nada, porque nada mudou. (Rodado no [emulador](/conceitos/emular-a-aws-no-computador-com-moto-e-localstack).)

Na vida real você não escreve esse leitor. Liga uma [Lambda](/conceitos/gatilhos-da-lambda) ou um [Pipe](/conceitos/eventbridge-pipes), e a AWS cuida dos ponteiros. Ler o stream pela Lambda não cobra a leitura.

## O que dá para fazer com isso

| Reação | Exemplo |
|---|---|
| Avisar outros sistemas | pedido gravado vira evento: o padrão [outbox](/conceitos/outbox-com-dynamodb-streams) |
| Manter totais | somar as vendas do dia em outro item |
| Guardar histórico | mandar o "antes" para o S3 |
| Alimentar a busca | copiar produtos para o OpenSearch |

A ordem é garantida **por chave**: as mudanças da Ana chegam na ordem em que aconteceram. Entre a Ana e o Bento, não há promessa. E o mesmo registro pode chegar **duas vezes** à sua função: ela precisa aguentar.

Se a função falhar, o pedaço do diário fica **parado** nela, tentando de novo, até os registros completarem 24 horas e sumirem. Ponha limite de tentativas, `BisectBatchOnFunctionError` e um destino para as falhas.

## A validade

O campo do TTL é um **número**: segundos desde 1970. Três erros comuns fazem o DynamoDB ignorar o campo em silêncio:

- guardar como texto;
- guardar em **milissegundos**, o padrão do JavaScript: a data cai perto do ano 59.000;
- guardar uma data com mais de cinco anos no passado.

O apagador passa quando pode: a documentação fala em **alguns dias**. Até lá, o item vencido aparece nas consultas. Filtre:

```py
import time
from boto3.dynamodb.conditions import Attr

vivos = carrinhos.scan(FilterExpression=Attr("expira_em").gt(int(time.time())))
```

A exclusão também cai no stream, assinada pelo serviço. É como arquivar antes de sumir: a função guarda no S3 só o que **venceu**. Este filtro, na ligação da Lambda, deixa passar apenas essas:

```json filtro.json
{
  "userIdentity": {
    "type": ["Service"],
    "principalId": ["dynamodb.amazonaws.com"]
  }
}
```

## Bons usos do TTL

Carrinhos parados, sessões, códigos de confirmação, travas temporárias e chaves de [idempotência](/conceitos/idempotencia-em-funcoes-na-lambda). Em todos, apagar alguns dias depois não faz mal, desde que o código confira a data.

> [!atencao] Contar com o TTL para cortar acesso
>
> Uma sessão que "expira em 15 minutos" pelo TTL pode viver dois dias. Quem decide se ela vale é o **seu código**, comparando a data. O TTL só varre o chão depois.
