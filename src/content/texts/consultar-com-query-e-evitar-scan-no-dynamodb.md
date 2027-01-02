> [!definicao]
>
> Há dois jeitos de trazer vários itens. **Query** recebe a partition key e lê só os itens dela, já em ordem. **Scan** lê **tudo**, da primeira à última ficha. Os dois podem devolver a mesma resposta, e um custa centenas de vezes mais que o outro.

> [!analogia] Bater de porta em porta
>
> O Davi precisa entregar uma carta para a Ana. Com o endereço, ele vai direto. Sem ele, **bate em todas as portas** do bairro perguntando "a Ana mora aqui?". No fim, entrega a mesma carta. Anotar só as casas em que a resposta foi "sim" não devolve as horas de caminhada.

```animacao
porta-em-porta-aws
```

## Os dois, medidos

Três mil pedidos de 100 clientes, cada pedido com perto de meio kilobyte. A pergunta: "quais são os pedidos da Ana?".

```py medir.py
import boto3
from boto3.dynamodb.conditions import Attr, Key

pedidos = boto3.resource("dynamodb").Table("pedidos")

def tudo(operacao, **filtros):
    itens = lidos = 0; unidades = 0.0
    while True:
        r = operacao(ReturnConsumedCapacity="TOTAL", **filtros)
        itens += r["Count"]; lidos += r["ScannedCount"]
        unidades += r["ConsumedCapacity"]["CapacityUnits"]
        if "LastEvaluatedKey" not in r:
            return itens, lidos, unidades
        filtros["ExclusiveStartKey"] = r["LastEvaluatedKey"]

print(f"{'':16}{'devolveu':>9}{'leu':>7}{'unidades':>10}")
print("Query           {:9}{:7}{:10.1f}".format(*tudo(pedidos.query, KeyConditionExpression=Key("cliente").eq("ana"))))
print("Scan com filtro {:9}{:7}{:10.1f}".format(*tudo(pedidos.scan, FilterExpression=Attr("cliente").eq("ana"))))
```

O resultado:

```text saída
                 devolveu    leu  unidades
Query                  30     30       2.0
Scan com filtro        30   3000     174.0
```

A mesma resposta, com um gasto cerca de cem vezes maior. E a diferença **cresce com a tabela**: com 3 milhões de pedidos, o Query continua igual, e o Scan custa mil vezes mais que este. (Rodado no [emulador](/conceitos/emular-a-aws-no-computador-com-moto-e-localstack), que usa o motor de testes da própria AWS.)

## Um Query completo

```py ultimos.py
import boto3
from boto3.dynamodb.conditions import Attr, Key

pedidos = boto3.resource("dynamodb").Table("pedidos")

resposta = pedidos.query(
    KeyConditionExpression=Key("cliente").eq("ana") & Key("quando").begins_with("2026-10"),
    ScanIndexForward=False,
    Limit=3,
    ProjectionExpression="quando, #t",
    ExpressionAttributeNames={"#t": "total"},
)
for p in resposta["Items"]:
    print(p["quando"], p["total"])
print("tem mais?", "LastEvaluatedKey" in resposta)
```

O resultado:

```text saída
2026-10-17T20:20:09 40
2026-10-13T12:00:45 20
2026-10-01T16:40:27 30
tem mais? True
```

- `begins_with` na sort key pega só outubro. Também valem `between`, `>` e `<`. **Não vale** "contém", nem "termina com".
- `ScanIndexForward=False` inverte a ordem: do mais novo para o mais antigo.
- `#t` é um apelido, porque `total` é uma [palavra reservada](https://docs.aws.amazon.com/amazondynamodb/latest/developerguide/ReservedWords.html).
- `ProjectionExpression` encolhe a resposta. Assim como o filtro, **não** encolhe a conta.

## O filtro engana

`FilterExpression` parece o `WHERE` do SQL, e não é. O DynamoDB lê, **cobra**, e depois joga fora o que não combina. O `Limit` também age antes do filtro: `Limit=10` com filtro lê dez itens e pode devolver zero, mesmo havendo centenas adiante.

Use filtro para tirar poucos itens de uma gaveta já pequena. Se ele joga fora a maioria, falta um [índice](/conceitos/indices-gsi-e-lsi-no-dynamodb).

## Páginas

Cada resposta para em **1 MB** lido, ou no seu `Limit`. Se sobrou algo, vem junto um `LastEvaluatedKey`, e você o devolve como `ExclusiveStartKey`. Quem esquece esse laço tem um relatório que funciona em teste e perde linhas em produção, **sem erro nenhum**.

Não existe "pular para a página 7". Existe "continuar daqui", como na [paginação por cursor](/conceitos/paginacao-por-cursor-no-mongodb).

## Quando o Scan é aceitável

| Situação | Melhor caminho |
|---|---|
| Tabela de configuração com 40 itens | Scan, sem culpa |
| Migração única, de madrugada | Scan em partes, devagar |
| Relatório do mês | [exportar para o S3](/conceitos/backup-restauracao-e-exportacao-no-dynamodb) e usar o Athena |
| Tela que o cliente abre | nunca |

```text Um Scan de 20 GB a cada hora, no mês
DynamoDB, leituras  1.887.436.800 leituras  US$    353,89
---------------------------------------------------------
Total do mês                                US$    353,89
```

Cada unidade lê 8 KB na leitura eventual. Vinte gigabytes lidos de hora em hora passam de mil e oitocentos milhões de unidades. É assim que uma tabela barata vira a maior linha da fatura.

> [!atencao] O Scan que passou na revisão
>
> Em teste há 50 itens, e o Scan responde em 5 milissegundos. Ninguém nota. Seis meses depois, a tela leva 40 segundos. Na revisão de código, trate a palavra `scan` como um alarme e tire a permissão `dynamodb:Scan` do papel da aplicação: o erro aparece no primeiro dia.
