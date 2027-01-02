> [!definicao]
>
> Uma **transação** junta várias gravações em um pacote: ou **todas** acontecem, ou **nenhuma**. No DynamoDB, ela vai em uma chamada só, a `TransactWriteItems`, com até **100 operações** e 4 MB. Não existe "abrir", "pensar um pouco" e "confirmar".

> [!analogia] A troca de figurinhas
>
> A Lia tem a 27, e o Bento tem a 90. Ninguém entrega primeiro: se um correr, o outro fica sem nada. Eles põem as duas na mesa, conferem se são **aquelas mesmas**, e soltam **ao mesmo tempo**. Se a do Bento for repetida, cada um pega a sua de volta, e nada aconteceu.

```animacao
troca-de-figurinhas-aws
```

## Vender a última cesta

Três coisas precisam ser verdade juntas: o estoque baixa, o pedido nasce, e o cupom é usado uma vez só.

```py vender.py
import boto3
from botocore.exceptions import ClientError

d = boto3.client("dynamodb")

def vender(pedido, cliente, cupom):
    passos = ["estoque", "pedido", "cupom"]
    try:
        d.transact_write_items(
            ClientRequestToken=pedido,
            TransactItems=[
                {"Update": {"TableName": "loja", "Key": {"id": {"S": "ESTOQUE#cesta"}},
                            "UpdateExpression": "SET quantidade = quantidade - :um",
                            "ConditionExpression": "quantidade >= :um",
                            "ExpressionAttributeValues": {":um": {"N": "1"}}}},
                {"Put": {"TableName": "loja", "Item": {"id": {"S": f"PEDIDO#{pedido}"}, "cliente": {"S": cliente}},
                         "ConditionExpression": "attribute_not_exists(id)"}},
                {"Put": {"TableName": "loja", "Item": {"id": {"S": f"CUPOM#{cupom}#{cliente}"}},
                         "ConditionExpression": "attribute_not_exists(id)"}},
            ])
        return "vendido"
    except ClientError as e:
        motivos = e.response.get("CancellationReasons", [])
        return "recusado por: " + ", ".join(p for p, m in zip(passos, motivos) if m["Code"] != "None")

def estoque():
    return d.get_item(TableName="loja", Key={"id": {"S": "ESTOQUE#cesta"}}, ConsistentRead=True)["Item"]["quantidade"]["N"]

print("812 ", vender("812", "ana", "VERAO"), "| restam", estoque())
print("812 ", vender("812", "ana", "VERAO"), "| restam", estoque(), "(repetido)")
print("813 ", vender("813", "ana", "VERAO"), "| restam", estoque())
print("814 ", vender("814", "bento", "VERAO"), "| restam", estoque())
print("815 ", vender("815", "caio", "VERAO"), "| restam", estoque())
```

```text saída
812  vendido | restam 1
812  vendido | restam 1 (repetido)
813  recusado por: cupom | restam 1
814  vendido | restam 0
815  recusado por: estoque | restam 0
```

Leia linha por linha:

- **812, de novo**: a mesma chamada com o mesmo token não vendeu outra cesta. Isso protege contra a internet que caiu no meio da resposta.
- **813**: a Ana já tinha usado o cupom. O estoque **não** baixou, embora ele estivesse antes na lista.
- **815**: acabou. Não nasceu pedido, e o cupom do Caio continua valendo.

(Rodado no [emulador](/conceitos/emular-a-aws-no-computador-com-moto-e-localstack), com o motor de testes da AWS.)

## As regras

| Regra | Valor |
|---|---|
| Operações por transação | 100 |
| Tamanho somado | 4 MB |
| Mesmo item duas vezes | proibido |
| Alcance | uma conta e uma região |
| Repetir com o mesmo `ClientRequestToken` | seguro por 10 minutos |
| Mesmo token com conteúdo diferente | erro `IdempotentParameterMismatch` |

Para ler vários itens como uma foto do mesmo instante, existe a `TransactGetItems`, também com até 100.

## Por que foi cancelada?

O erro é sempre `TransactionCanceledException`. O que interessa está em `CancellationReasons`, uma lista **na mesma ordem** dos passos:

| Código | Significa | O que fazer |
|---|---|---|
| `ConditionalCheckFailed` | a condição daquele passo não valia | é regra de negócio: avise a pessoa |
| `TransactionConflict` | outra operação mexia no mesmo item | tente de novo, com uma pausa |
| `ThrottlingError` | faltou capacidade | tente de novo, com pausa maior |
| `None` | este passo estava certo | nada |

Não repita às cegas: insistir em `ConditionalCheckFailed` dá o mesmo resultado para sempre.

## Quanto custa

O **dobro** de cada unidade, porque o DynamoDB passa duas vezes em cada item: prepara e confirma. A venda acima usa 3 itens, ou 6 unidades.

```text 300 mil vendas no mês, com transação e sem
DynamoDB, escritas  1.800.000 escritas  US$      1,69
-----------------------------------------------------
Total do mês                            US$      1,69

DynamoDB, escritas  900.000 escritas  US$      0,84
---------------------------------------------------
Total do mês                          US$      0,84
```

A diferença não chega a um dólar. O custo a vigiar é outro: a **disputa**. Mil pessoas comprando a mesma cesta põem mil transações no mesmo item, e muitas voltam com `TransactionConflict`. Veja [como espalhar](/conceitos/particao-quente-e-como-espalhar-no-dynamodb).

## Quando não precisa

- Um item só: use [escrita condicional](/conceitos/escrita-condicional-e-trava-otimista-no-dynamodb), pela metade do preço.
- Muitos itens sem ligação entre si: `BatchWriteItem`, de 25 em 25, que **não** é tudo ou nada.
- Passos em sistemas diferentes, como cobrar o cartão: nenhuma transação de banco alcança. É caso de [saga](/conceitos/padrao-saga-no-step-functions).

> [!atencao] Ler, decidir e só então abrir a transação
>
> Um código lê o estoque, vê "1", e monta a transação **sem condição**, porque "já conferi". Entre a leitura e a gravação, outra pessoa comprou. A conferência precisa estar **dentro** da transação, na `ConditionExpression`.
