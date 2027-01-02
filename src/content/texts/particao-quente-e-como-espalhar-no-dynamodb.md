> [!definicao]
>
> **Partição quente** é quando um pedaço da tabela recebe muito mais movimento que os outros. Cada partição tem um teto de **1.000 gravações e 3.000 leituras por segundo**. Se o item da moda passa disso, os pedidos dele são recusados, mesmo com a tabela quase vazia.

> [!analogia] A barraca do pastel
>
> A feira tem cinquenta barracas, e a fila toda está em **uma**: a do pastel. Não adianta abrir mais barracas de verdura. O que resolve é abrir **dez janelas** na do pastel e mandar cada pessoa para uma, no sorteio. No fim do dia, alguém soma o caixa das dez.

```animacao
barraca-do-pastel-aws
```

## Como ela aparece

- Erros de *throttling* (`ProvisionedThroughputExceededException` ou `ThrottlingException`) com o consumo **bem abaixo** do limite da tabela.
- Só alguns clientes reclamam, sempre os mesmos.
- O motivo no erro traz `KeyRangeThroughputExceeded`: o limite estourado foi o da faixa de chaves, e não o da tabela.

Para descobrir **qual** chave, ligue o *CloudWatch Contributor Insights* da tabela: ele lista as mais acessadas.

```bash para a sua conta
aws dynamodb update-contributor-insights --table-name pedidos \
  --contributor-insights-action ENABLE
```

## O que ele já faz por você

O DynamoDB percebe a partição esquentando e dá a ela capacidade emprestada das outras. Se duas chaves populares moram juntas, ele as separa em partições diferentes. No limite, uma chave fica **sozinha** na partição dela. Aí acabou: o teto é físico.

```ramos
De onde vem o calor?
Leitura de um item só -> Cache na frente
Gravação em um contador -> Dividir em pedaços
Gravação de muitos itens com a mesma chave -> Dividir a chave
O índice, e não a tabela -> Trocar a chave do GSI
```

## Dividir a gravação

A votação da "fruta do verão" recebe 5 mil votos por segundo na manga. Um contador aguenta mil. Com dez pedaços, cada voto sorteia um:

```py votos.py
import random
import boto3
from boto3.dynamodb.conditions import Key

tabela = boto3.resource("dynamodb").Table("votos")
PEDACOS = 10

def votar(fruta):
    tabela.update_item(
        Key={"chave": f"{fruta}#{random.randrange(PEDACOS)}"},
        UpdateExpression="ADD votos :um", ExpressionAttributeValues={":um": 1})

def apurar(fruta):
    partes = [tabela.get_item(Key={"chave": f"{fruta}#{n}"}).get("Item", {}).get("votos", 0)
              for n in range(PEDACOS)]
    return [int(p) for p in partes], int(sum(partes))

if __name__ == "__main__":
    random.seed(3)
    for _ in range(400):
        votar("manga")
    partes, total = apurar("manga")
    print("pedaços:", partes)
    print("total:  ", total)
```

```text saída
pedaços: [49, 39, 30, 31, 41, 44, 46, 30, 40, 50]
total:   400
```

O teto passou de mil para perto de dez mil gravações por segundo. A conta mudou de lado: **gravar** continua custando um, e **apurar** passou a custar dez leituras. Se muita gente lê o total, guarde a soma pronta a cada poucos segundos.

## Sortear ou calcular?

Com sorteio, você não sabe em qual pedaço um voto caiu. Se precisa **achar** o item depois, calcule o pedaço a partir de algo que se conhece, como o número do pedido:

```py
import zlib

def pedaco(pedido: str, pedacos: int = 10) -> int:
    return zlib.crc32(pedido.encode()) % pedacos

print([pedaco(p) for p in ("812", "813", "814", "815")])
```

```text saída
[0, 6, 7, 9]
```

O pedido 812 cai sempre no mesmo lugar: busca direta. Já "listar tudo do dia" vira dez consultas em paralelo, uma por pedaço.

**Quantos pedaços?** Divida o pico esperado por mil e dobre. Cinco mil por segundo pedem cinco; use dez. Aumentar depois é possível. Diminuir exige cuidado, porque os antigos continuam com dados.

## Estoque disputado

O estoque também se divide: 1.000 cestas viram dez caixas de 100. Cada venda sorteia uma caixa e baixa [com condição](/conceitos/escrita-condicional-e-trava-otimista-no-dynamodb). Achou vazia? Tenta outra. Perto do fim, as tentativas aumentam. Combine isso com uma [sala de espera](/conceitos/loja-na-aws-aguentar-a-black-friday).

## Esfriar a leitura

Um produto na capa do site recebe 20 mil leituras por segundo. Dividir obrigaria a gravar dez cópias. Mais direto é guardá-lo por **cinco segundos** em um [cache](/conceitos/padroes-de-cache-no-elasticache): o banco passa a responder uma vez a cada cinco segundos. O **DAX** é um cache feito só para o DynamoDB, com os mesmos comandos, e cobra por máquina ligada.

> [!atencao] Dividir tudo desde o primeiro dia
>
> Uma tabela com trinta pedidos por minuto não precisa de pedaços, e cada consulta fica dez vezes mais trabalhosa. Anote o plano, meça, e divida **a chave que esquentou**.
