> [!definicao]
>
> **Entregar** é mandar a mesma fala a cada ligação da sala. O API Gateway aceita uma ligação por chamada, então mil pessoas são mil chamadas. O projeto as divide em grupos e manda muitas ao mesmo tempo.

> [!analogia] O aviso no prédio
>
> A água vai faltar às 15h. Se o síndico bate em 200 portas, a última família sabe às 16h. Ele chama um ajudante por bloco, e cada ajudante aperta vários interfones de uma vez. Apartamento vazio? O ajudante anota, e amanhã ninguém perde tempo tocando lá.

```animacao
interfone-do-bloco-aws
```

## Quem acorda a entrega

A função que grava a fala não entrega. O [Stream](/conceitos/streams-e-ttl-no-dynamodb) da tabela avisa que algo novo entrou, e só então a entrega começa. A Bia recebe o "gravado" sem esperar os outros.

```hcl infra/funcoes.tf
# só as falas acordam a função; ligações e ingressos passam direto
resource "aws_lambda_event_source_mapping" "falas" {
  event_source_arn               = aws_dynamodb_table.chat.stream_arn
  function_name                  = aws_lambda_function.f["dividir"].arn
  starting_position              = "LATEST"
  batch_size                     = 10
  maximum_retry_attempts         = 3
  maximum_record_age_in_seconds  = 60
  bisect_batch_on_function_error = true

  filter_criteria {
    filter {
      pattern = jsonencode({ eventName = ["INSERT"], dynamodb = { Keys = { sk = { S = [{ prefix = "FALA#" }] } } } })
    }
  }

  destination_config {
    on_failure { destination_arn = aws_sqs_queue.sobras.arn }
  }
}
```

O **filtro** evita acordar a função a cada entrada e saída de gente. O Stream respeita a ordem dentro da sala: se uma fala falha, as seguintes esperam. Daí as três travas: no máximo 3 tentativas, no máximo 60 segundos, e o aviso do que sobrou vai para uma fila.

## Dividir

```py funcoes/dividir.py
def dividir(evento, _):
    """Acordada pelo Stream a cada fala nova."""
    for registro in evento["Records"]:
        fala = registro["dynamodb"]["NewImage"]
        sala = fala["pk"]["S"][5:]
        mensagem = {"tipo": "fala", "numero": fala["sk"]["S"][5:], "pessoa": fala["pessoa"]["S"], "texto": fala["texto"]["S"]}
        for grupo in em_grupos(ligacoes(sala)):
            funcoes.invoke(FunctionName=os.environ["ENTREGAR"], InvocationType="Event",
                           Payload=json.dumps({"sala": sala, "mensagem": mensagem, "ligacoes": grupo}))

def ligacoes(sala):
    pedido = {"KeyConditionExpression": Key("pk").eq(f"SALA#{sala}") & Key("sk").begins_with("LIGACAO#"), "ProjectionExpression": "sk"}
    while True:
        r = tabela.query(**pedido)
        yield from (i["sk"][8:] for i in r["Items"])
        if "LastEvaluatedKey" not in r:
            return
        pedido["ExclusiveStartKey"] = r["LastEvaluatedKey"]
```

```text saída
4.500 pessoas viram 3 chamadas: [2000, 2000, 500]
```

Cada grupo vira uma chamada solta, que corre em paralelo com as outras. Duas mil ligações por chamada cabem no limite de 1 MB da [chamada assíncrona](/conceitos/o-que-acontece-quando-a-lambda-e-chamada), e com folga.

## Entregar

```py funcoes/entregar.py
JUNTAS = 50
portal = boto3.client("apigatewaymanagementapi", endpoint_url=os.environ["PORTAL"], config=Config(max_pool_connections=JUNTAS, retries={"mode": "adaptive", "max_attempts": 4}))
tabela = boto3.resource("dynamodb").Table(os.environ["TABELA"])

def entregar(evento, _):
    """Recebe até 2.000 ligações por vez; quem divide é a função anterior."""
    texto = json.dumps(evento["mensagem"], ensure_ascii=False).encode()
    with ThreadPoolExecutor(JUNTAS) as grupo:
        sumidas = [x for x in grupo.map(lambda l: mandar(l, texto), evento["ligacoes"]) if x]
    with tabela.batch_writer() as lote:
        for ligacao in sumidas:
            lote.delete_item(Key={"pk": f"SALA#{evento['sala']}", "sk": f"LIGACAO#{ligacao}"})
    return {"entregues": len(evento["ligacoes"]) - len(sumidas), "sumidas": len(sumidas)}

def mandar(ligacao, texto):
    try:
        portal.post_to_connection(ConnectionId=ligacao, Data=texto)
    except portal.exceptions.GoneException:
        return ligacao  # 410: a pessoa já foi embora
```

O tempo de cada envio é quase todo espera pela rede. Cinquenta linhas de execução esperam juntas. O teste usa um servidor local que demora 15 milésimos por entrega e diz "foi embora" para uma em cada cem:

```text Duas mil pessoas, medido nesta máquina
uma por vez, 2.000 pessoas:  33,8 s (medido em 200)
50 juntas, 2.000 pessoas:    2,2 s
resultado: {'entregues': 1980, 'sumidas': 20}
```

O número da AWS será outro, porque depende da rede e da memória da função. A proporção é o que interessa.

`max_pool_connections` precisa acompanhar o número de linhas. O padrão do boto3 é 10: com 50 linhas e 10 conexões, 40 ficam na fila, e o ganho some sem nenhum erro.

## O 410

A documentação do `@connections` define o **410 Gone**: a ligação não existe mais. Não tente de novo. A função devolve o número, e o lote apaga o item. É assim que a lista se limpa de quem saiu pela janela.

## Quem perdeu a entrega

A entrega é um **aviso**, e não a verdade. O aparelho guarda o número da última fala que viu. Quando religa, pede as que vieram depois, com `perdidas`.

Se recebe a fala 12 depois da 9, também pede. E se a mesma fala chega duas vezes, porque uma tentativa se repetiu, o número igual a faz ser ignorada.

## Até onde vai

| Sala | Chamadas de entrega por fala | Opinião |
|---|---|---|
| 50 pessoas | 1 | confortável |
| 2.000 pessoas | 1 | funciona; olhe a conta |
| 20.000 pessoas | 10 | atraso perceptível e fatura alta |

O `@connections` também tem limite de pedidos por segundo na conta. Em sala grande com conversa animada, junte as falas de meio segundo em um pacote só, ou mude para [contêineres](/conceitos/chat-na-aws-chat-com-conteineres-e-valkey).

## Alarmes

- **Idade do registro mais antigo** (`IteratorAge`) acima de 5 segundos: a sala está atrasada.
- **Fila de sobras** com qualquer item: alguma fala não foi entregue a ninguém.
- **`Throttles`** em `entregar`: o limite de execuções simultâneas chegou.

> [!atencao] Entregar dentro da função que recebe
>
> Funciona com cinco amigos. Com mil, quem fala espera a entrega inteira, a função passa do tempo, e o aparelho entende como falha e manda de novo. Receber é curto; entregar é outro trabalho.
