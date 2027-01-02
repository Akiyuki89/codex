> [!definicao]
>
> O **EventBridge Pipes** liga **uma** origem a **um** destino. No caminho, pode **filtrar** o que não interessa, **enriquecer** com um dado de outro lugar e **mudar o formato**. Ele substitui aquela função Lambda de vinte linhas que só lê de um lado e escreve do outro.

> [!analogia] A mangueira com filtro
>
> Da caixa d'água até o regador, dá para ir e voltar com um **balde**, o dia todo. Ou ligar uma **mangueira**. Na ponta, uma tela segura as folhas. No meio, um potinho mistura o adubo. Uma vez ligada, ninguém precisa carregar nada. Mas é **uma** mangueira, de **um** ponto a **um** ponto.

```animacao
mangueira-com-filtro-aws
```

## As quatro partes

**Um cano, da origem ao destino**

```fluxo
Origem | fila SQS, DynamoDB Streams, Kinesis, Kafka, Amazon MQ
Filtro | um padrão igual ao das regras; o resto é descartado
Enriquecer | uma Lambda, uma API ou um Step Functions Express devolve mais dados
Destino | mais de quinze tipos: barramento, fila, Step Functions, Lambda, API…
```

Só a origem e o destino são obrigatórios.

Na origem, o Pipes **busca** as mensagens por você, em lotes, e apaga da fila quando o destino confirma. É o mesmo papel do leitor que liga a [fila à Lambda](/conceitos/consumir-fila-sqs-com-lambda).

## O caso que mais aparece

A tabela `pedidos`, no [DynamoDB](/conceitos/streams-e-ttl-no-dynamodb), avisa cada mudança. Queremos publicar **só** quando um pedido passa a `pago`. O filtro:

```json filtro.json
{
  "eventName": ["MODIFY"],
  "dynamodb": {
    "NewImage": { "situacao": { "S": ["pago"] } },
    "OldImage": { "situacao": { "S": [{ "anything-but": ["pago"] }] } }
  }
}
```

Repare no `OldImage`. Sem ele, mudar o **endereço** de um pedido já pago dispararia "pedido pago" outra vez.

Dá para testar o filtro antes de criar o cano, porque a língua é a mesma das regras. Três mudanças na tabela:

```py testar.py
import boto3, json
events = boto3.client("events")
filtro = open("filtro.json").read()

def mudanca(antes, depois, tipo="MODIFY"):
    return {"eventName": tipo, "dynamodb": {
        "OldImage": {"situacao": {"S": antes}}, "NewImage": {"situacao": {"S": depois}}}}

for nome, m in [("esperando -> pago", mudanca("esperando", "pago")),
                ("pago -> pago (mudou o endereço)", mudanca("pago", "pago")),
                ("pago -> entregue", mudanca("pago", "entregue"))]:
    # o teste exige os campos de um evento comum em volta
    evento = {"id": "1", "account": "123456789012", "source": "teste", "region": "sa-east-1",
              "time": "2027-01-02T10:00:00Z", "resources": [], "detail-type": "teste", "detail": {}, **m}
    passa = events.test_event_pattern(EventPattern=filtro, Event=json.dumps(evento))["Result"]
    print("passa " if passa else "barra ", nome)
```

O resultado:

```text saída
passa  esperando -> pago
barra  pago -> pago (mudou o endereço)
barra  pago -> entregue
```

O filtro foi conferido em um [emulador](/conceitos/emular-a-aws-no-computador-com-moto-e-localstack). O cano em si, não: o emulador que usamos não tem o Pipes, e o que segue é para a sua conta.

## Criar

```hcl main.tf
resource "aws_pipes_pipe" "pago" {
  name     = "pedido-pago"
  role_arn = aws_iam_role.pipe.arn
  source   = aws_dynamodb_table.pedidos.stream_arn
  target   = aws_cloudwatch_event_bus.loja.arn

  source_parameters {
    dynamodb_stream_parameters {
      starting_position      = "LATEST"
      batch_size             = 10
      maximum_retry_attempts = 5
      dead_letter_config { arn = aws_sqs_queue.pipe_dlq.arn }
    }
    filter_criteria {
      filter { pattern = file("filtro.json") }
    }
  }

  target_parameters {
    input_template = <<-EOT
      { "pedido": "<$.dynamodb.NewImage.id.S>", "total": <$.dynamodb.NewImage.total.N> }
    EOT
    eventbridge_event_bus_parameters {
      source      = "loja.pedidos"
      detail_type = "PedidoPago"
    }
  }
}

resource "aws_dynamodb_table" "pedidos" {
  name             = "pedidos"
  billing_mode     = "PAY_PER_REQUEST"
  hash_key         = "id"
  stream_enabled   = true
  stream_view_type = "NEW_AND_OLD_IMAGES"
  attribute {
    name = "id"
    type = "S"
  }
}

resource "aws_cloudwatch_event_bus" "loja" {
  name = "loja"
}

resource "aws_sqs_queue" "pipe_dlq" {
  name = "pipe-dlq"
}

resource "aws_iam_role" "pipe" {
  name = "pipe-pedidos"
  assume_role_policy = jsonencode({
    Version = "2012-10-17"
    Statement = [{ Effect = "Allow", Action = "sts:AssumeRole",
      Principal = { Service = "pipes.amazonaws.com" } }]
  })
}
```

O resultado:

```text saída
Success! The configuration is valid.
```

Ainda falta a política do papel: **ler** do stream e **publicar** no barramento. Um cano sem permissão fica no estado `CREATE_FAILED`, ou para de andar em silêncio. Esse desenho é o do [outbox](/conceitos/outbox-com-dynamodb-streams), explicado em outro artigo.

`starting_position = "LATEST"` quer dizer "a partir de agora". Com `TRIM_HORIZON`, ele começa pelo que ainda está guardado, até 24 horas para trás.

## Pipes, regra ou função

| | Pipes | Regra no barramento | Lambda |
|---|---|---|---|
| Origens | uma | muitas | o que você programar |
| Destinos | um | até cinco por regra | o que você programar |
| Lê de filas e streams | sim | não | sim |
| Mantém a ordem da origem | sim, se ela tiver | não | sim |
| Regra de negócio | não | não | **sim** |

Os dois primeiros andam juntos: um cano leva do banco ao barramento, e as regras espalham.

## Quanto custa

Por evento que **passa** no filtro, em blocos de 64 KB. Os barrados não são cobrados:

```text 10 milhões de mudanças por mês, 1 milhão passa no filtro
EventBridge Pipes  1.000.000 blocos de 64 KB  US$      0,69
-----------------------------------------------------------
Total do mês                                  US$      0,69
```

O enriquecimento e o destino cobram o preço deles.

## Quando não usar

- **Há conta a fazer.** Calcular frete, consultar duas tabelas, decidir: escreva uma função.
- **O destino é uma Lambda e não há filtro nem enriquecimento.** A ligação direta da Lambda faz o mesmo, sem custo extra.
- **Vários destinos.** Um cano por destino multiplica as leituras na origem.

> [!atencao] O enriquecimento que virou gargalo
>
> O passo do meio é **síncrono**: o cano espera a resposta para seguir. Se ele chama uma API que responde em dois segundos, o cano inteiro anda nesse ritmo, e a fila cresce atrás. Enriqueça com dados que estão **perto**, ou deixe o destino buscar o que falta.
