> [!definicao]
>
> O programa grava o pedido no banco e depois publica o evento. Se ele cai **entre as duas coisas**, o pedido existe e ninguém foi avisado. O **outbox** (caixa de saída) resolve: o aviso é gravado **no banco, junto com o pedido**, na mesma transação. Depois, outro processo lê os avisos e publica. No DynamoDB, esse processo é o **stream** da tabela.

> [!analogia] O recibo com papel-carbono
>
> A Neide vende e depois, quando lembra, anota no caderno do contador. Em dia cheio, ela **esquece**. Com o bloco de **papel-carbono**, não tem como: ao escrever o recibo, a cópia do contador **já ficou pronta**. No fim do dia, alguém recolhe as cópias. Pode até recolher a mesma duas vezes. Mas cada uma tem um número.

```animacao
carbono-do-contador-aws
```

## Por que inverter não resolve

| Ordem | O que dá errado |
|---|---|
| grava, depois publica | caiu no meio: pedido sem aviso |
| publica, depois grava | a gravação falhou: aviso de um pedido que não existe |
| os dois ao mesmo tempo | qualquer um dos dois acima |

Não existe uma transação que una o DynamoDB e o EventBridge. A saída é usar **um** lugar só.

## Gravar os dois juntos

```py comprar.py
import boto3, json, time, uuid
db = boto3.client("dynamodb")

def comprar(pedido, total):
    evento = str(uuid.uuid4())
    db.transact_write_items(TransactItems=[
        {"Put": {"TableName": "loja",
                 "Item": {"pk": {"S": f"PEDIDO#{pedido}"}, "total": {"N": str(total)}},
                 "ConditionExpression": "attribute_not_exists(pk)"}},
        {"Put": {"TableName": "loja",
                 "Item": {"pk": {"S": f"EVENTO#{evento}"},
                          "tipo": {"S": "PedidoCriado"},
                          "dados": {"S": json.dumps({"pedido": pedido, "total": total})},
                          "apagar_em": {"N": str(int(time.time()) + 7 * 86400)}}}},
    ])
```

Ou entram os dois, ou nenhum. O `apagar_em` é o [TTL](/conceitos/streams-e-ttl-no-dynamodb): daqui a sete dias, o aviso some sozinho, e a tabela não enche de lixo.

## Entregar

O stream chama esta função a cada mudança na tabela. Ela só faz uma coisa:

```py entregar.py
import boto3, json
bus = boto3.client("events")

def tratar(event, context):
    for r in event["Records"]:
        novo = r["dynamodb"]["NewImage"]
        dados = json.loads(novo["dados"]["S"])
        dados["evento"] = novo["pk"]["S"].removeprefix("EVENTO#")      # o número do recibo
        resp = bus.put_events(Entries=[{
            "EventBusName": "loja", "Source": "loja.pedidos",
            "DetailType": novo["tipo"]["S"], "Detail": json.dumps(dados)}])
        if resp["FailedEntryCount"]:
            raise RuntimeError("o barramento recusou")                 # o stream tenta de novo
```

E a ligação, com um filtro para acordar só com os **avisos**, e não com cada pedido:

```bash ligar.sh
aws lambda create-event-source-mapping --function-name entregar \
  --event-source-arn $(aws dynamodb describe-table --table-name loja \
      --query Table.LatestStreamArn --output text) \
  --starting-position TRIM_HORIZON --batch-size 10 \
  --maximum-retry-attempts 5 --bisect-batch-on-function-error \
  --filter-criteria '{"Filters": [{"Pattern":
    "{\"eventName\": [\"INSERT\"], \"dynamodb\": {\"Keys\": {\"pk\": {\"S\": [{\"prefix\": \"EVENTO#\"}]}}}}"}]}' \
  --query '[State,BatchSize]' --output text
```

Duas compras e uma repetida:

```text saída
P-1: gravado
P-2: gravado
P-1: já existe, nada gravado e nenhum aviso

no barramento:
   PedidoCriado P-1 64.9 evento fb476a8b…
   PedidoCriado P-2 38 evento 7b3bee71…
   outros: 0
```

A compra repetida foi recusada, e **nenhum** aviso saiu por ela. Os dois juntos, ou nada. (Rodou em um [emulador](/conceitos/emular-a-aws-no-computador-com-moto-e-localstack), com a função executando de verdade.)

## Sem função, com Pipes

A função acima só repassa. Na sua conta, o [EventBridge Pipes](/conceitos/eventbridge-pipes) faz o mesmo sem código: origem no stream, o mesmo filtro, destino no barramento. Prefira assim, quando não houver nada a calcular.

## Precisa mesmo do item de aviso?

Dá para publicar direto a partir da mudança do **pedido**, sem gravar o aviso. Um item a menos, e dois problemas:

| | Aviso separado | Direto do pedido |
|---|---|---|
| O evento diz | "pedido pago", o fato | "o campo mudou de A para B" |
| Mudar a tabela | não mexe no evento | **quebra** quem ouve |
| Um ato, dois eventos | dois itens | difícil |
| Custo | uma gravação a mais | nada |

Para um sistema pequeno, o direto serve. Quando **outros times** ouvem, grave o aviso. Ele é o seu [contrato](/conceitos/contratos-de-evento-que-nao-quebram-na-aws).

## Os cuidados

- O stream guarda por **24 horas**. Se a função ficar quebrada por mais que isso, os avisos passam. Ponha um alarme em `IteratorAge` e um destino para as falhas.
- Um aviso com erro **trava** os que vêm atrás, no mesmo pedaço do stream. Por isso o limite de tentativas e o `bisect`, que divide o lote para isolar o culpado.
- A entrega é **ao menos uma vez**. Se a função publicar e cair antes de confirmar, o aviso sai de novo, com o **mesmo** número. Quem ouve guarda os números já vistos.
- A ordem vale por chave. Como cada aviso tem a sua, dois avisos do mesmo pedido **podem** trocar de lugar. Se a ordem importa, use uma chave de partição comum, com o pedido na frente.

## Quanto custa

A transação cobra o dobro de cada gravação. Um milhão de pedidos, com pedido e aviso:

```text 1 milhão de pedidos com outbox
dois itens, em transação       4.000.000 escritas  US$      3,75
chamadas, em lotes de 10         100.000 chamadas  US$      0,02
EventBridge, eventos próprios   1.000.000 eventos  US$      1,00
----------------------------------------------------------------
Total do mês                                       US$      4,77
```

A leitura do stream pela Lambda não é cobrada.

## Quando não usar

- **Perder um aviso não faz mal**, como o de "alguém abriu a página".
- **O banco é relacional.** A ideia é a mesma, com uma tabela `outbox` e um processo que lê: veja [outbox pattern](/conceitos/outbox-pattern).

> [!atencao] "Nunca caiu entre as duas linhas"
>
> Cai, sim, e é no pior momento: no deploy, no pico, no tempo limite da função. Com cem mil pedidos por mês, uma chance em cem mil é **um cliente por mês** que pagou e não foi atendido. O outbox custa vinte linhas. Achar esse cliente, depois, custa a confiança dele.
