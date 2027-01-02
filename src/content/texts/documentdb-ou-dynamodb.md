> [!definicao]
>
> Os dois são chamados de **NoSQL** e guardam algo parecido com JSON. A semelhança acaba aí. O **DocumentDB** é um banco com servidor, que procura por qualquer campo. O **DynamoDB** não tem servidor e procura pela **chave** que você definiu. A escolha depende das perguntas que o seu sistema faz.

> [!analogia] A gaveta livre e o armário numerado
>
> Numa **gaveta livre**, você joga as fichas e depois procura como quiser: por nome, por bairro, por cor. Com ajuda de umas divisórias, acha rápido. Num **armário de escaninhos numerados**, quem sabe o número pega na hora, mesmo que sejam um milhão. Quem não sabe abre **um por um**.

```animacao
gaveta-e-escaninhos-aws
```

## O mesmo pedido nos dois

```json pedido.json
{
  "_id": "P-1042",
  "cliente": { "nome": "Ana", "bairro": "Centro" },
  "itens": [{ "nome": "manga", "qtd": 3 }, { "nome": "uva", "qtd": 1 }],
  "total": 38.5
}
```

No **DocumentDB**, ele entra assim mesmo. Depois, qualquer pergunta vale:

```js consultas no DocumentDB
db.pedidos.find({ "cliente.bairro": "Centro", total: { $gt: 30 } })
db.pedidos.find({ "itens.nome": "manga" })
db.pedidos.aggregate([{ $group: { _id: "$cliente.bairro", vendido: { $sum: "$total" } } }])
```

Sem índice, são lentas. Com um índice no campo, rápidas. E você pode criar o índice **depois**, quando a pergunta aparecer.

No **DynamoDB**, a chave foi escolhida no começo. Vamos pôr mil pedidos e fazer a mesma pergunta de dois jeitos:

```py perguntas.py
import boto3
from boto3.dynamodb.conditions import Attr
from decimal import Decimal

t = boto3.resource("dynamodb").Table("pedidos")
bairros = ["Centro", "Jardim", "Vila", "Porto", "Lapa"]
with t.batch_writer() as lote:
    for n in range(1000):
        lote.put_item(Item={
            "id": f"P-{n}", "cliente": {"nome": f"cliente {n}", "bairro": bairros[n % 5]},
            "total": Decimal(n % 90), "obs": "entregar na portaria " * 20,
        })

r = t.get_item(Key={"id": "P-42"}, ReturnConsumedCapacity="TOTAL")
print("pela chave:  achou 1, leu 1,", r["ConsumedCapacity"]["CapacityUnits"], "unidade")

achou = leu = custo = 0
pedido = dict(FilterExpression=Attr("cliente.bairro").eq("Centro"), ReturnConsumedCapacity="TOTAL")
while True:
    r = t.scan(**pedido)
    achou += r["Count"]; leu += r["ScannedCount"]; custo += r["ConsumedCapacity"]["CapacityUnits"]
    if "LastEvaluatedKey" not in r: break
    pedido["ExclusiveStartKey"] = r["LastEvaluatedKey"]
print(f"pelo bairro: achou {achou}, leu {leu}, {custo} unidades")
```

```text saída
pela chave:  achou 1, leu 1, 0.5 unidade
pelo bairro: achou 200, leu 1000, 58.0 unidades
```

Para achar duzentos, ele leu **mil**, e você paga pelo que foi lido. Um [índice](/conceitos/indices-gsi-e-lsi-no-dynamodb) resolveria essa pergunta, mas o `bairro` teria de sair de dentro do `cliente` e virar um campo de primeiro nível. (Medido em um [emulador](/conceitos/emular-a-aws-no-computador-com-moto-e-localstack).)

## Lado a lado

| | DocumentDB | DynamoDB |
|---|---|---|
| Procurar por | qualquer campo | chave e índices planejados |
| Somar e agrupar | sim, `aggregate` | não: faz-se fora dele |
| Tamanho de uma ficha | 16 MB | **400 KB** |
| Servidor | você escolhe, ou usa o modo sem servidor | não existe |
| Parado, custa | as horas do cluster | só o que está guardado |
| Crescer | máquina maior, mais réplicas de leitura | sozinho |
| Conexão | fica aberta, dentro da VPC | cada pedido é uma chamada HTTPS |
| Com Lambda | precisa de VPC e cuidado com conexões | encaixa sem preparo |
| Aprender | rápido, para quem vem de SQL ou MongoDB | exige [modelar pelas perguntas](/conceitos/modelagem-em-tabela-unica-no-dynamodb) |
| Sair da AWS | há outros MongoDB | é só da AWS |

## Como decidir

```ramos
O que o seu sistema precisa?
Já existe e usa MongoDB -> DocumentDB ou Atlas
As perguntas mudam toda semana -> DocumentDB ou PostgreSQL
Cinco perguntas conhecidas, sempre pela mesma chave -> DynamoDB
Tráfego que vai de zero a muito -> DynamoDB
Funções Lambda e quase nenhum uso à noite -> DynamoDB
Relatórios que cruzam tudo -> PostgreSQL
```

O PostgreSQL aparece duas vezes de propósito. Ele guarda JSON em colunas `jsonb`, com índice, e ainda faz `JOIN`. Para a quitanda, que tem pedidos, clientes e relatórios, ele é a escolha mais tranquila.

## Quanto custa cada jeito de cobrar

Um site com 300 mil gravações e 3 milhões de leituras por mês, no DynamoDB:

```text DynamoDB, 5 GB guardados
DynamoDB, escritas    300.000 escritas  US$      0,28
DynamoDB, leituras  3.000.000 leituras  US$      0,56
DynamoDB, guardar                 5 GB  US$      1,88
-----------------------------------------------------
Total do mês                            US$      2,72
```

O DocumentDB cobra as horas de ao menos uma instância, o disco, as operações de disco e o backup. O menor cluster custa mais que isso, mesmo sem ninguém usar: confira os valores de São Paulo na [página oficial](https://aws.amazon.com/documentdb/pricing/). Com uso alto e constante, a conta pode **virar**, porque a hora da máquina é a mesma com mil ou com um milhão de pedidos.

> [!atencao] "É tudo JSON, dá para trocar depois"
>
> Dá, e custa reescrever todas as consultas. No DynamoDB, a forma de guardar **é** a resposta às perguntas: outra pergunta pede outra chave. Antes de criar a primeira tabela, escreva no papel as consultas que as telas fazem. Se você não consegue listar, ainda não é hora do DynamoDB.
