> [!definicao]
>
> Uma **escrita condicional** diz ao DynamoDB: "grave, **se** isto for verdade". A conferência e a gravação acontecem juntas, sem ninguém no meio. A **trava otimista** usa isso para edição: cada item tem um número de versão, e a gravação só passa se o número ainda for o que você leu.

> [!analogia] A ata com número de versão
>
> A ata da associação circula entre os vizinhos. A Neide leva a **versão 7** para corrigir. O Davi também. Ela devolve primeiro, e a pasta passa para a 8. Quando o Davi chega, a secretária olha o rodapé: "a sua é da 7, e já estamos na 8. Leia a nova e refaça". Ninguém trancou a ata, e **nada** se perdeu.

```animacao
ata-com-versao-aws
```

## O estrago sem condição

Vinte pessoas somam um ponto ao mesmo placar, ao mesmo tempo. Cada uma lê, soma e grava. Três jeitos de fazer:

```py placar.py
import threading
import boto3
from boto3.dynamodb.conditions import Attr
from botocore.exceptions import ClientError

def somar_sem_cuidado(t):
    n = t.get_item(Key={"id": "placar"}, ConsistentRead=True)["Item"]["pontos"]
    t.update_item(Key={"id": "placar"}, UpdateExpression="SET pontos = :n", ExpressionAttributeValues={":n": n + 1})

def somar_com_versao(t):
    while True:
        item = t.get_item(Key={"id": "placar"}, ConsistentRead=True)["Item"]
        try:
            t.update_item(Key={"id": "placar"},
                UpdateExpression="SET pontos = :n, versao = :nova",
                ConditionExpression=Attr("versao").eq(item["versao"]),
                ExpressionAttributeValues={":n": item["pontos"] + 1, ":nova": item["versao"] + 1})
            return
        except ClientError as e:
            if e.response["Error"]["Code"] != "ConditionalCheckFailedException":
                raise
            recusas.append(1)

def somar_direto(t):
    t.update_item(Key={"id": "placar"}, UpdateExpression="ADD pontos :um", ExpressionAttributeValues={":um": 1})

for jeito in (somar_sem_cuidado, somar_com_versao, somar_direto):
    recusas = []
    boto3.resource("dynamodb").Table("jogo").put_item(Item={"id": "placar", "pontos": 0, "versao": 1})
    largada = threading.Barrier(20)
    def pessoa(tabela):
        largada.wait()
        jeito(tabela)
    grupo = [threading.Thread(target=pessoa, args=(boto3.session.Session().resource("dynamodb").Table("jogo"),)) for _ in range(20)]
    [p.start() for p in grupo]; [p.join() for p in grupo]
    fim = boto3.resource("dynamodb").Table("jogo").get_item(Key={"id": "placar"})["Item"]["pontos"]
    print(f"{jeito.__name__:18} placar final: {fim:2}   recusas: {len(recusas)}")
```

```text saída
somar_sem_cuidado  placar final:  1   recusas: 0
somar_com_versao   placar final: 20   recusas: 109
somar_direto       placar final: 20   recusas: 0
```

O primeiro jeito perdeu pontos **sem nenhum erro**. Os outros dois chegaram a 20. O número exato do primeiro e das recusas muda a cada execução, porque depende de quem chega antes. (Rodado no [emulador](/conceitos/emular-a-aws-no-computador-com-moto-e-localstack).)

## Escolha o jeito

| Situação | Use |
|---|---|
| Somar ou descontar um número | `ADD`, ou `SET n = n - :x` com condição |
| Criar sem passar por cima | `attribute_not_exists(chave)` |
| Uma pessoa edita um formulário | número de versão |
| Mudar de estado | `estado = :antes`: só cancela se ainda estiver aberto |
| Vários itens juntos | [transação](/conceitos/transacoes-no-dynamodb) |

## Criar uma vez só

```bash
aws dynamodb put-item --table-name clientes \
  --item '{"email": {"S": "ana@exemplo.example"}, "nome": {"S": "Ana"}}' \
  --condition-expression 'attribute_not_exists(email)'
```

Rodado pela segunda vez:

```text saída
An error occurred (ConditionalCheckFailedException) when calling the PutItem operation: The conditional request failed
```

É também a base da [idempotência](/conceitos/idempotencia-em-funcoes-na-lambda): grave o número do evento com essa condição, e a repetição se denuncia sozinha.

## Como mostrar para a pessoa

O formulário leva a versão escondida. Na hora de salvar, se vier a recusa, não jogue fora o que a pessoa digitou. Mostre: "o Davi alterou este pedido há um minuto", com os dois textos lado a lado. Peça o item atual junto com o erro, e economize uma leitura:

```py
tabela.update_item(
    ...,
    ReturnValuesOnConditionCheckFailure="ALL_OLD",
)
```

## Quanto custa a recusa

A gravação recusada **cobra** as unidades do item, como se tivesse dado certo. Com muita gente no mesmo item, o laço de repetição vira conta e fila. Espere um tempo sorteado entre as tentativas, e limite o número delas.

Se a disputa for a regra, e não a exceção, mude o desenho: uma fila [FIFO](/conceitos/filas-standard-e-fifo-no-sqs) que trata um por vez, ou a divisão em [vários pedaços](/conceitos/particao-quente-e-como-espalhar-no-dynamodb).

> [!atencao] `put-item` com versão, mas sem condição
>
> Há código que guarda o campo `versao`, soma um a cada gravação e **nunca o compara**. Parece protegido e não está. O campo só serve se estiver dentro da `ConditionExpression`.
