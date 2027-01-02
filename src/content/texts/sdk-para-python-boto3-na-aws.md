> [!definicao]
>
> O **Boto3** é o SDK da AWS para Python. Com poucas linhas, um programa lista recursos, grava arquivos e liga e desliga máquinas. É a escolha mais comum para automação, porque Python já está em quase todo servidor e na Lambda.

> [!analogia] O despachante
>
> Para tirar um documento, a Jandira paga um **despachante**. Ele sabe qual formulário usar, preenche, assina como procurador e volta com o papel. Se o guichê recusa, ele traz o **motivo escrito**. Há o despachante novato, que só conhece seis guichês, e o antigo, que conhece todos.

```animacao
despachante-dos-papeis-aws
```

## Instalar e chamar

```bash trecho
pip install boto3
```

As versões atuais pedem **Python 3.10** ou mais novo.

```py primeiro.py
import boto3

s3 = boto3.client("s3")

resposta = s3.list_objects_v2(Bucket="quitanda-notas")
print(len(resposta["Contents"]), "notas; tem mais?", resposta["IsTruncated"])

total = bytes_ = 0
for pagina in s3.get_paginator("list_objects_v2").paginate(Bucket="quitanda-notas"):
    for nota in pagina.get("Contents", []):
        total += 1
        bytes_ += nota["Size"]
print(total, "notas,", bytes_, "bytes")
```

O resultado:

```text saída de python3 primeiro.py
1000 notas; tem mais? True
1200 notas, 13200 bytes
```

O balde tem 1.200 notas. A primeira chamada trouxe **1.000** e avisou que havia mais. Quem não lê o aviso faz relatório errado sem nenhum erro na tela. O **paginador** pede as páginas seguintes sozinho. (Saídas de um [emulador](/conceitos/emular-a-aws-no-computador-com-moto-e-localstack).)

O `.get("Contents", [])` também importa: em um balde vazio, a chave `Contents` **não existe**.

## client ou resource

| | `boto3.client("s3")` | `boto3.resource("s3")` |
|---|---|---|
| Serviços | todos | poucos: S3, DynamoDB, EC2, SQS, SNS, IAM e mais alguns |
| Estilo | funções iguais às da API | objetos: `balde.objects.all()` |
| Novidades da AWS | chegam | a AWS não acrescenta mais recursos |
| Usar em várias *threads* | pode | um por *thread* |

Aprenda o `client`. Abra exceção para a tabela do DynamoDB, que em `resource` dispensa as letras de tipo.

## Dinheiro não é float

```py pedidos.py
from decimal import Decimal
import boto3
from botocore.exceptions import ClientError

pedidos = boto3.resource("dynamodb").Table("Pedidos")

try:
    pedidos.put_item(Item={"id": "812", "total": 79.9})
except TypeError as e:
    print("recusado:", e)

pedidos.put_item(Item={"id": "812", "total": Decimal("79.90"), "cliente": "Bia"})
print(pedidos.get_item(Key={"id": "812"})["Item"])

try:
    pedidos.put_item(Item={"id": "812"}, ConditionExpression="attribute_not_exists(id)")
except ClientError as e:
    print("código:", e.response["Error"]["Code"])
```

O resultado:

```text saída de python3 pedidos.py
recusado: Float types are not supported. Use Decimal types instead.
{'id': '812', 'total': Decimal('79.90'), 'cliente': 'Bia'}
código: ConditionalCheckFailedException
```

O número vai entre aspas: `Decimal("79.90")`. Com `Decimal(79.9)`, o erro do float já entrou.

## Tratar erro pelo código

```ramos
O que fazer com um ClientError?
Código esperado, como NoSuchKey -> trate como caso normal e siga
AccessDenied -> falta permissão. Não adianta repetir, avise e pare
Throttling ou 5xx -> o Boto3 já tentou de novo. Desista ou devolva à fila
Qualquer outro -> deixe subir, com o RequestId no log
```

Nunca compare a **mensagem**. Ela muda. O código é o contrato. E nunca escreva `except Exception: pass`: a permissão que faltou some, e o programa diz que fez.

## Configurar o cliente

Os valores de fábrica esperam **60 segundos** para conectar e 60 para ler. Atrás de um site, isso é uma eternidade:

```py cliente.py
import boto3
from botocore.config import Config

sqs = boto3.client("sqs", config=Config(
    connect_timeout=2,
    read_timeout=5,
    retries={"total_max_attempts": 3, "mode": "standard"},
    max_pool_connections=50,      # o padrão é 10; suba junto com as threads
))
print(sqs.meta.config.read_timeout, sqs.meta.region_name)
```

O resultado:

```text saída
5 sa-east-1
```

Cuidado com a espera longa do SQS: se o programa pede 20 segundos, o `read_timeout` tem de ser maior que 20.

## Mandar arquivo grande

`put_object` manda tudo em um pedido só. `upload_file` **divide** em partes, manda em paralelo e repete só a parte que falhou:

```py trecho
boto3.client("s3").upload_file("backup.tar", "quitanda-notas", "backup/2027-01-02.tar")
```

## Limites, custo e quando não usar

- O SDK é gratuito. Cada página listada é um pedido cobrado pelo serviço.
- Em código **assíncrono** (`asyncio`), o Boto3 trava o laço de eventos. Rode em `asyncio.to_thread` ou aceite a limitação.
- Na Lambda, o Boto3 já vem instalado, em versão escolhida pela AWS. Usou novidade? Leve a sua no pacote.
- Para criar o que vai durar, prefira [CloudFormation](/conceitos/aws-cloudformation) ou Terraform.

> [!atencao] A região esquecida
>
> `boto3.client("ec2")` lista as máquinas de **uma** região. Um relatório de "todas as instâncias" que só olha São Paulo não vê o servidor esquecido na Virgínia, que continua na fatura. Percorra `describe_regions()` quando a pergunta for sobre a conta inteira.
