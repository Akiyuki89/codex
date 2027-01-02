> [!definicao]
>
> Na **tabela única**, clientes, pedidos e endereços moram na **mesma tabela**, lado a lado. O motivo não é economizar tabela. É que o DynamoDB não junta tabelas (não há `JOIN`), e itens com a mesma partition key chegam **em uma leitura só**.

> [!analogia] A mala da família
>
> Viajando em cinco, dá para organizar por tipo: uma mala só de meias, outra só de camisas. No hotel, para **vestir a Lia**, abrem-se cinco malas. A outra forma é **uma mala por pessoa**, com divisórias: meias aqui, camisas ali. Quem quer a Lia pronta abre uma mala. Já contar todas as meias da família ficou mais chato.

```animacao
mala-da-familia-aws
```

## Comece pelas perguntas

| # | Pergunta | Quantas vezes |
|---|---|---|
| 1 | Os dados do cliente, com endereços e últimos pedidos | toda abertura do aplicativo |
| 2 | Um pedido com todos os itens | toda consulta de pedido |
| 3 | Pedidos que saem hoje | a cada minuto, na entrega |

Se aparecer "quanto vendeu cada fruta por mês", ela não entra nesta tabela: é relatório.

## Desenhe as chaves

| Item | `PK` | `SK` |
|---|---|---|
| Cliente | `CLIENTE#ana` | `PERFIL` |
| Endereço | `CLIENTE#ana` | `ENDERECO#casa` |
| Pedido, na gaveta do cliente | `CLIENTE#ana` | `PEDIDO#2027-01-02#812` |
| Pedido, com detalhes | `PEDIDO#812` | `RESUMO` |
| Fruta do pedido | `PEDIDO#812` | `ITEM#01` |

`PK` e `SK` são nomes vazios de propósito, porque guardam coisas diferentes em cada linha. O **prefixo** diz o tipo e impede que um cliente `812` se confunda com um pedido `812`.

Há um resumo do pedido em dois lugares. **Repetir é normal aqui.** No banco relacional, seria um defeito. Aqui, é o preço de ler tudo de uma vez.

```py carga.py
import boto3

tabela = boto3.resource("dynamodb").Table("quitanda")
with tabela.batch_writer() as lote:
    for item in [
        {"PK": "CLIENTE#ana", "SK": "PERFIL", "nome": "Ana", "fone": "11 90000-0000"},
        {"PK": "CLIENTE#ana", "SK": "ENDERECO#casa", "rua": "Rua das Uvas, 30"},
        {"PK": "CLIENTE#ana", "SK": "PEDIDO#2026-12-20#790", "total": 38},
        {"PK": "CLIENTE#ana", "SK": "PEDIDO#2027-01-02#812", "total": 65, "sai_em": "2027-01-02"},
        {"PK": "PEDIDO#812", "SK": "RESUMO", "cliente": "ana", "total": 65},
        {"PK": "PEDIDO#812", "SK": "ITEM#01", "produto": "manga", "kg": 2},
        {"PK": "PEDIDO#812", "SK": "ITEM#02", "produto": "uva", "kg": 1},
    ]:
        lote.put_item(Item=item)
```

## Responda

```py perguntas.py
import boto3
from boto3.dynamodb.conditions import Key

tabela = boto3.resource("dynamodb").Table("quitanda")

def buscar(titulo, **filtro):
    r = tabela.query(ReturnConsumedCapacity="TOTAL", **filtro)
    print(f"{titulo} ({r['ConsumedCapacity']['CapacityUnits']} unidade)")
    for i in r["Items"]:
        print("  ", i["SK"], {k: str(v) for k, v in i.items() if k not in ("PK", "SK")})

buscar("Tela inicial da Ana", KeyConditionExpression=Key("PK").eq("CLIENTE#ana"))
buscar("Só os pedidos de 2027", KeyConditionExpression=Key("PK").eq("CLIENTE#ana") & Key("SK").begins_with("PEDIDO#2027"))
buscar("O pedido 812 inteiro", KeyConditionExpression=Key("PK").eq("PEDIDO#812"))
```

O resultado:

```text saída
Tela inicial da Ana (0.5 unidade)
   ENDERECO#casa {'rua': 'Rua das Uvas, 30'}
   PEDIDO#2026-12-20#790 {'total': '38'}
   PEDIDO#2027-01-02#812 {'sai_em': '2027-01-02', 'total': '65'}
   PERFIL {'fone': '11 90000-0000', 'nome': 'Ana'}
Só os pedidos de 2027 (0.5 unidade)
   PEDIDO#2027-01-02#812 {'sai_em': '2027-01-02', 'total': '65'}
O pedido 812 inteiro (0.5 unidade)
   ITEM#01 {'produto': 'manga', 'kg': '2'}
   ITEM#02 {'produto': 'uva', 'kg': '1'}
   RESUMO {'cliente': 'ana', 'total': '65'}
```

Quatro tipos de informação em **meia unidade** de leitura. Em tabelas separadas, seriam três idas ao banco. (Rodado no [emulador](/conceitos/emular-a-aws-no-computador-com-moto-e-localstack).)

A pergunta 3 fica com um [índice esparso](/conceitos/indices-gsi-e-lsi-no-dynamodb) em `sai_em`: só os pedidos com entrega marcada entram nele.

## Relações, traduzidas

| Relação | Como guardar |
|---|---|
| Um para poucos (endereços) | uma lista dentro do item, se couber em 400 KB e mudar junto |
| Um para muitos (pedidos) | mesma `PK`, com `SK` diferente |
| Muitos para muitos (cliente e cupom) | um item por par, e um índice que inverte `PK` e `SK` |

Ao gravar o pedido nos dois lugares, use uma [transação](/conceitos/transacoes-no-dynamodb), para não ficar só um deles.

## Os custos que os entusiastas não contam

- **Ler a tabela no console** vira um quebra-cabeça. Documente as chaves no repositório.
- **Exportar para relatório** exige separar os tipos depois.
- **Permissão e backup** valem para tudo junto: não dá para restaurar só os pedidos.
- **Mudar de ideia** custa caro. Pergunta nova pode pedir índice novo ou reescrever itens.

## Uma ou várias?

```ramos
As telas leem tipos diferentes juntos?
Sim, e isso acontece muito -> Tabela única para esse grupo
Não, cada tela lê um tipo -> Uma tabela por tipo, mais clara
O sistema ainda muda toda semana -> Várias tabelas, ou um banco relacional
Times diferentes cuidam de cada parte -> Uma tabela por time
```

O meio do caminho costuma ser o melhor: cliente e pedido juntos, e catálogo de produtos em outra tabela, porque **ninguém os lê na mesma consulta**.

> [!atencao] Tabela única como prova de capricho
>
> Há times que enfiam vinte tipos em uma tabela porque ouviram que "é o certo". Sem uma leitura que os junte, eles só herdaram a parte ruim. A pergunta a fazer para cada tipo: **que consulta traz este item junto com aquele?** Sem resposta, separe.
