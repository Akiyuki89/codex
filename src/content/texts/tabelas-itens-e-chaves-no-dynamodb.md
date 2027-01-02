> [!definicao]
>
> O **Amazon DynamoDB** é um banco que guarda **itens** e os encontra por uma **chave**. Não há servidor, versão nem disco para escolher. Com dez itens ou dez bilhões, buscar pela chave leva poucos milissegundos. O preço dessa velocidade: você precisa saber, antes, **como vai procurar**.

> [!analogia] O fichário de gavetas
>
> No fichário da quitanda, cada **gaveta** tem o nome de um cliente. Dentro dela, as fichas ficam em **ordem de data**. Para ver os pedidos da Ana, a Neide abre uma gaveta e pega as fichas da frente. Não importa se há dez ou dez mil gavetas. Mas "quem comprou manga em maio?" obriga a abrir **todas**.

```animacao
fichario-de-gavetas-aws
```

## As palavras

| DynamoDB | O que é | No banco relacional seria |
|---|---|---|
| Tabela | o fichário inteiro | tabela |
| Item | uma ficha, de até **400 KB** | linha |
| Atributo | um campo da ficha | coluna, mas cada linha tem as suas |
| *Partition key* | o nome da gaveta | parte da chave primária |
| *Sort key* | a posição dentro da gaveta | a outra parte |

A sort key é opcional. Sem ela, cada gaveta tem **uma** ficha só.

## Criar a tabela

```bash
aws dynamodb create-table --table-name pedidos \
  --attribute-definitions AttributeName=cliente,AttributeType=S AttributeName=quando,AttributeType=S \
  --key-schema AttributeName=cliente,KeyType=HASH AttributeName=quando,KeyType=RANGE \
  --billing-mode PAY_PER_REQUEST \
  --query 'TableDescription.[TableName,TableStatus]' --output text
```

```text saída
pedidos	ACTIVE
```

`HASH` é o nome antigo da partition key, e `RANGE`, o da sort key. Só os campos da **chave** são declarados. `PAY_PER_REQUEST` quer dizer pagar por pedido, sem reservar nada. (As saídas vêm de um [emulador](/conceitos/emular-a-aws-no-computador-com-moto-e-localstack).)

## Guardar

```json pedido.json
{
  "cliente": { "S": "ana" },
  "quando": { "S": "2027-01-02T09:30" },
  "total": { "N": "64.90" },
  "itens": { "L": [{ "S": "manga" }, { "S": "uva" }] },
  "entregue": { "BOOL": false }
}
```

```bash
aws dynamodb put-item --table-name pedidos --item file://pedido.json
```

As letras dizem o **tipo**: `S` é texto, `N` é número, `L` é lista, `M` é um objeto e `BOOL` é sim ou não. O número viaja entre aspas para não perder casas decimais no caminho.

Guardamos mais dois pedidos: um da Ana em dezembro, com um campo `cupom` que o outro não tem, e um do Bento. Ninguém precisou avisar a tabela.

## Buscar um

```bash
aws dynamodb get-item --table-name pedidos \
  --key '{"cliente": {"S": "ana"}, "quando": {"S": "2027-01-02T09:30"}}' \
  --query 'Item.{total: total.N, primeiro: itens.L[0].S}'
```

```json saída
{
    "total": "64.90",
    "primeiro": "manga"
}
```

A chave precisa vir **completa**. Só com `cliente`, o DynamoDB não sabe qual ficha da gaveta você quer, e recusa:

```bash
aws dynamodb get-item --table-name pedidos --key '{"cliente": {"S": "ana"}}'
```

```text saída
An error occurred (ValidationException) when calling the GetItem operation: The number of conditions on the keys is invalid
```

Para trazer **várias** da mesma gaveta, existe o [Query](/conceitos/consultar-com-query-e-evitar-scan-no-dynamodb).

## Em Python, sem as letras

```py pedidos.py
import boto3
from decimal import Decimal

pedidos = boto3.resource("dynamodb").Table("pedidos")

pedidos.put_item(Item={"cliente": "caio", "quando": "2027-01-03T08:00", "total": Decimal("51.20")})

achado = pedidos.get_item(Key={"cliente": "caio", "quando": "2027-01-03T08:00"})
print(achado["Item"]["total"])

nada = pedidos.get_item(Key={"cliente": "caio", "quando": "2030-01-01T00:00"})
print("Item" in nada)
```

O resultado:

```text saída
51.20
False
```

Dois detalhes que derrubam quem começa: dinheiro é `Decimal`, porque `float` é recusado. E um item que não existe **não dá erro**: a resposta volta sem o campo `Item`.

## put-item apaga o que havia

`put-item` com uma chave que já existe **troca o item inteiro**. Se você mandar só o campo `entregue`, o total e a lista somem. Para mudar um campo:

```bash
aws dynamodb update-item --table-name pedidos \
  --key '{"cliente": {"S": "ana"}, "quando": {"S": "2027-01-02T09:30"}}' \
  --update-expression 'SET entregue = :sim' \
  --expression-attribute-values '{":sim": {"BOOL": true}}' \
  --return-values ALL_NEW --query 'Attributes.[entregue.BOOL, total.N]' --output text
```

```text saída
True	64.90
```

O total continua lá. Os `:sim` são espaços preenchidos à parte, para que um dado nunca seja lido como comando.

## Quando não usar

```ramos
Como você vai procurar?
Sempre por uma chave conhecida -> DynamoDB brilha
Por qualquer campo, cada dia um -> Banco relacional
Somar, agrupar e comparar meses -> Banco relacional, ou exportar e usar o Athena
Arquivos maiores que 400 KB -> S3, com o endereço guardado aqui
```

> [!atencao] Começar pela tabela
>
> Em SQL, você desenha as tabelas e depois inventa consultas. Aqui, a ordem é ao contrário: liste **as perguntas** que o sistema faz, uma por linha, e só então escolha a chave. Chave de tabela pronta não se altera: muda-se criando outra e copiando.
