> [!definicao]
>
> A tabela responde a uma pergunta. Um **índice secundário** responde a outra, sobre os mesmos dados: é uma **cópia** organizada por outra chave, que o DynamoDB atualiza sozinho. O **GSI** (global) tem chave livre. O **LSI** (local) mantém a partition key e troca só a ordem.

> [!analogia] O índice remissivo do livro
>
> O livro de receitas está na ordem dos capítulos. No fim, há o **índice remissivo**: "manga, páginas 12, 40 e 93". Ele é outra ordem para o mesmo conteúdo. Ocupa folhas, e quando alguém acrescenta uma receita, **duas** coisas precisam ser escritas. Receita sem manga não aparece na linha da manga.

```animacao
indice-remissivo-aws
```

## GSI e LSI

| | GSI | LSI |
|---|---|---|
| Partition key | qualquer campo | a mesma da tabela |
| Criar depois da tabela | sim | **não** |
| Apagar | sim | não |
| Leitura na hora, sem atraso | não, só eventual | sim, se pedir |
| Quantos | 20, com aumento possível | 5 |
| Limite escondido | nenhum | 10 GB por gaveta |

Na dúvida, **GSI**. O LSI só ganha quando a leitura precisa enxergar a gravação feita no mesmo instante, e ele traz um limite de 10 GB por partition key que aparece anos depois.

## Criar um GSI

A tabela de pedidos usa `cliente` como chave. A entrega quer outra coisa: "o que sai **hoje**, por bairro?".

```bash tabela.sh
aws dynamodb create-table --table-name pedidos --billing-mode PAY_PER_REQUEST \
  --attribute-definitions AttributeName=cliente,AttributeType=S AttributeName=pedido,AttributeType=S \
      AttributeName=sai_em,AttributeType=S AttributeName=bairro,AttributeType=S \
  --key-schema AttributeName=cliente,KeyType=HASH AttributeName=pedido,KeyType=RANGE \
  --global-secondary-indexes '[{
      "IndexName": "por-entrega",
      "KeySchema": [{"AttributeName": "sai_em", "KeyType": "HASH"}, {"AttributeName": "bairro", "KeyType": "RANGE"}],
      "Projection": {"ProjectionType": "INCLUDE", "NonKeyAttributes": ["total"]}
  }]' > /dev/null
```

```py entregas.py
import boto3
from boto3.dynamodb.conditions import Key

pedidos = boto3.resource("dynamodb").Table("pedidos")

def guardar(**item):
    gasto = pedidos.put_item(Item=item, ReturnConsumedCapacity="INDEXES")["ConsumedCapacity"]
    indices = sum(i["CapacityUnits"] for i in gasto.get("GlobalSecondaryIndexes", {}).values())
    print(f"{item['pedido']}: tabela {gasto['Table']['CapacityUnits']:.0f}, índice {indices:.0f}")

guardar(cliente="ana", pedido="812", total=65, sai_em="2027-01-02", bairro="centro", obs="portão azul")
guardar(cliente="bento", pedido="813", total=40, sai_em="2027-01-02", bairro="barra")
guardar(cliente="caio", pedido="814", total=90)   # ainda não tem data de entrega

hoje = pedidos.query(IndexName="por-entrega", KeyConditionExpression=Key("sai_em").eq("2027-01-02"))
for p in hoje["Items"]:
    print(sorted(p.items()))
```

```text saída
812: tabela 1, índice 1
813: tabela 1, índice 1
814: tabela 1, índice 0
[('bairro', 'barra'), ('cliente', 'bento'), ('pedido', '813'), ('sai_em', '2027-01-02'), ('total', Decimal('40'))]
[('bairro', 'centro'), ('cliente', 'ana'), ('pedido', '812'), ('sai_em', '2027-01-02'), ('total', Decimal('65'))]
```

Três lições nessa saída, que vem de um [emulador](/conceitos/emular-a-aws-no-computador-com-moto-e-localstack) com o motor oficial de testes do DynamoDB:

1. O pedido 814 **não gastou** com o índice: sem `sai_em`, ele não entra lá.
2. Os bairros saíram em ordem alfabética: é a sort key do índice.
3. O campo `obs` não veio. O índice só leva a chave, a chave da tabela e o que você mandou copiar.

## O que copiar para o índice

| `ProjectionType` | Leva | Use quando |
|---|---|---|
| `KEYS_ONLY` | só as chaves | depois você busca o item completo |
| `INCLUDE` | chaves e uma lista de campos | a tela mostra poucos campos |
| `ALL` | tudo | o item é pequeno, ou a tela mostra tudo |

`ALL` dobra o espaço e faz cada mudança, em qualquer campo, gravar duas vezes. Com `INCLUDE`, mudar o `obs` não mexe no índice.

## O índice esparso

O item que não tem o campo fica de fora. Use isso de propósito: crie um campo `pendente` **só** nos pedidos pendentes e apague o campo quando resolver. O índice sobre ele tem 30 itens, mesmo que a tabela tenha 30 milhões. Consultá-lo custa quase nada.

## Chave com vários campos

Desde o fim de 2025, a chave de um GSI pode juntar **até quatro atributos** na partition key e quatro na sort key. Antes, era preciso criar um campo colado, como `SP#centro#2027-01-02`. Agora o índice usa `estado`, `bairro` e `sai_em` como estão. A tabela continua com um campo em cada. O emulador ainda não aceita essa forma.

## A armadilha do índice lento

Se o índice não consegue acompanhar as gravações, ele **segura a tabela**. Acontece com um GSI cuja chave é o status: todo pedido novo cai em `aberto`, e uma partição do índice recebe tudo. A tabela está bem desenhada, e a gravação falha por culpa dele. A [partição quente](/conceitos/particao-quente-e-como-espalhar-no-dynamodb) vale para índices também.

> [!atencao] Ler no índice logo depois de gravar
>
> O GSI chega uma fração de segundo depois. Um código que grava e consulta o índice na linha seguinte funciona em teste e falha às vezes em produção. Use a resposta da própria gravação, ou leia pela chave da **tabela** com leitura consistente.
