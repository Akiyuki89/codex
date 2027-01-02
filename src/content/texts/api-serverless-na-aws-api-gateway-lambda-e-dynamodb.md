> [!definicao]
>
> Aqui o desenho vira código. São dois arquivos: `clube.py` tem as **regras**, e `api.py` traduz o pedido que chega do **API Gateway**. Os dois rodam no seu computador, com um DynamoDB emulado, antes de qualquer conta na AWS.

> [!analogia] O drive-thru
>
> O cliente fala no **interfone**. A atendente confere e passa um papel pela janela. A cozinha lê o papel, monta e devolve. Ninguém da cozinha fala no interfone, e a atendente não cozinha. Se trocarem o interfone por um aplicativo, a cozinha nem percebe.

```animacao
drive-thru-aws
```

## A tabela

Cada linha tem um endereço de duas partes. `pk` diz **de quem** é, e `sk` diz **o que** é:

| pk | sk | Outros campos |
|---|---|---|
| `C#bia` | `ASSINATURA` | tamanho, desde |
| `C#bia` | `ENTREGA#2027-01-08` | dia, tamanho, situação |
| `C#bia` | `ENTREGA#2027-01-15` | dia, tamanho, situação |

Uma consulta por `C#bia` traz tudo, já em ordem de data. Para a cozinha, um índice agrupa por dia:

```hcl tabela.tf
resource "aws_dynamodb_table" "clube" {
  name                        = "clube"
  billing_mode                = "PAY_PER_REQUEST"
  deletion_protection_enabled = true
  hash_key                    = "pk"
  range_key                   = "sk"

  attribute {
    name = "pk"
    type = "S"
  }
  attribute {
    name = "sk"
    type = "S"
  }
  attribute {
    name = "dia"
    type = "S"
  }

  # a pergunta da cozinha: o que sai nesta sexta?
  global_secondary_index {
    name            = "por-dia"
    projection_type = "ALL"
    key_schema {
      attribute_name = "dia"
      key_type       = "HASH"
    }
    key_schema {
      attribute_name = "pk"
      key_type       = "RANGE"
    }
  }

  point_in_time_recovery { enabled = true }
}
```

## Assinar: tudo ou nada

```py clube.py
def assinar(cliente, tamanho, hoje):
    """A assinatura e as quatro primeiras entregas nascem juntas, ou nada nasce."""
    if tamanho not in TAMANHOS:
        raise Recusado(f"tamanhos: {', '.join(TAMANHOS)}")
    primeira = hoje + timedelta(2)  # de quarta em diante, a cesta desta sexta já foi comprada
    novo = [{**chave(cliente, "ASSINATURA"), "tamanho": tamanho, "desde": hoje.isoformat()}]
    novo += [entrega(cliente, dia, tamanho) for dia in sextas(primeira)]
    erro = tabela.meta.client.exceptions.TransactionCanceledException
    try:
        tabela.meta.client.transact_write_items(TransactItems=[
            {"Put": {"TableName": tabela.name, "Item": i, "ConditionExpression": "attribute_not_exists(pk)"}} for i in novo])
    except erro as e:
        if e.response["CancellationReasons"][0]["Code"] == "ConditionalCheckFailed":
            raise Recusado("você já tem uma assinatura") from e
        raise
```

A [transação](/conceitos/transacoes-no-dynamodb) grava cinco linhas ou nenhuma. E `attribute_not_exists(pk)` quer dizer "só se ainda não houver nada neste endereço". No clique duplo, o segundo pedido encontra a assinatura e recebe um "não" educado.

O jeito que parece natural é ler antes: "já existe? não? então grava". Entre a pergunta e a gravação cabem milissegundos, e dois cliques cabem neles. **A condição precisa ir dentro da gravação.**

## Pular a semana

```py clube.py
def pular(cliente, dia, agora):
    """Até quarta, às 18h. Pular duas vezes dá no mesmo."""
    limite = datetime.combine(date.fromisoformat(dia) - timedelta(2), time(18), SP)
    if agora >= limite:
        raise Recusado(f"o prazo para mudar esta entrega acabou em {limite:%d/%m às %Hh}")
    try:
        tabela.update_item(Key=chave(cliente, f"ENTREGA#{dia}"), UpdateExpression="SET situacao = :p",
                           ConditionExpression="attribute_exists(pk)", ExpressionAttributeValues={":p": "pulada"})
    except tabela.meta.client.exceptions.ConditionalCheckFailedException as e:
        raise Recusado("não há entrega sua nesse dia") from e
```

- O prazo é calculado no fuso de **São Paulo**. A Lambda roda em UTC: sem o fuso, o prazo das 18h acabaria às 15h.
- Pular duas vezes grava o mesmo valor. O navegador pode repetir o pedido sem medo.

## A semana que vira

Toda sexta, quem está na última sexta da fila ganha mais uma:

```py clube.py
def virar_semana(hoje):
    """Toda sexta: quem está marcado para a última sexta da fila ganha mais uma."""
    *_, ultima, nova = sextas(hoje - timedelta(1), SEMANAS + 1)
    feitas = 0
    for e in do_dia(ultima):
        try:
            tabela.put_item(Item=entrega(e["pk"][2:], nova, e["tamanho"]), ConditionExpression="attribute_not_exists(pk)")
            feitas += 1
        except tabela.meta.client.exceptions.ConditionalCheckFailedException:
            pass  # esta já tinha: rodar de novo não duplica
    return feitas
```

O relógio do [EventBridge Scheduler](/conceitos/scheduler-tarefas-com-hora-marcada-no-eventbridge) garante **pelo menos uma** chamada, e não exatamente uma. Por isso a segunda não pode criar nada.

```text os testes das regras, com o DynamoDB emulado
certo  assinar cria quatro sextas
certo  assinar na quinta comeca na outra semana
certo  assinar duas vezes e recusado
certo  pular ate quarta as 18h
certo  pular entrega que nao e minha
certo  virar a semana duas vezes nao duplica
certo  cancelar apaga so o futuro
```

## Do pedido à regra

```py api.py
ROTAS = {
    "GET /cardapio": cardapio,
    "GET /assinatura": ver,
    "POST /assinatura": assinar,
    "DELETE /assinatura": cancelar,
    "POST /entregas/{dia}/pular": pular,
    "GET /montagem/{dia}": montagem,
}

def receber(evento, contexto):
    inicio, rota = time.perf_counter(), evento["routeKey"]
    try:
        codigo, corpo = ROTAS[rota](ler(evento))
    except (clube.Recusado, ValueError) as erro:
        codigo, corpo = 400, {"erro": str(erro)}
    registrar(rota, codigo, (time.perf_counter() - inicio) * 1000, contexto.aws_request_id)
    return {"statusCode": codigo, "headers": {"content-type": "application/json", "cache-control": "no-store"},
            "body": "" if corpo is None else json.dumps(corpo, ensure_ascii=False, default=NUMEROS)}
```

O `try` segura só as recusas da regra, que viram 400 com um texto para a tela. Um **defeito** de verdade não é capturado: a Lambda registra o erro, a pessoa recebe um 500 e o alarme toca. Quem captura tudo apaga as pistas.

## As seis rotas, na função de verdade

O pacote subiu para um [emulador](/conceitos/emular-a-aws-no-computador-com-moto-e-localstack), que executa a função em contêiner. Cada chamada leva o evento no formato que o API Gateway manda:

```text rota, quem chamou, código e começo da resposta
GET /cardapio                        200  {"tamanhos": {"pequena": 5990, "media": 8990, "grande": 12990}}
GET /assinatura (bia)                404  {"erro": "você ainda não tem assinatura"}
POST /assinatura (bia)               201  {"tamanho": "media", "preco_centavos": 8990, "desde": "2027-01-02", "entregas": [{"dia": "2027-01-08", "situ
POST /assinatura (bia)               400  {"erro": "tamanhos: pequena, media, grande"}
POST /entregas/{dia}/pular (bia)     200  {"dia": "2027-01-15", "situacao": "pulada"}
POST /entregas/{dia}/pular (caio)    400  {"erro": "não há entrega sua nesse dia"}
POST /assinatura (caio)              201  {"tamanho": "pequena", "preco_centavos": 5990, "desde": "2027-01-02", "entregas": [{"dia": "2027-01-08", "si
GET /montagem/{dia} (bia)            403  {"erro": "só para a equipe"}
GET /montagem/{dia} (rui)            200  {"pequena": 1, "media": 0, "grande": 0}
DELETE /assinatura (bia)             204
```

Veja as linhas do Caio e da Bia. Antes de assinar, o Caio tenta pular a entrega de um dia em que ele não tem nada, e recebe um 400. Depois, a contagem da cozinha mostra só a cesta dele, porque a Bia pulou a semana. O endereço não traz o número do cliente: **a função só olha dentro da caixa de quem fez o login**. Não há como pedir a caixa do vizinho.

## A porta

```hcl porta.tf
# rota = autorização que o crachá precisa trazer; null = aberta a todos
rotas = {
  "GET /cardapio"              = null
  "GET /assinatura"            = "clube/ver"
  "POST /assinatura"           = "clube/mudar"
  "DELETE /assinatura"         = "clube/mudar"
  "POST /entregas/{dia}/pular" = "clube/mudar"
  "GET /montagem/{dia}"        = "clube/ver"
}

resource "aws_apigatewayv2_route" "rota" {
  for_each             = local.rotas
  api_id               = aws_apigatewayv2_api.clube.id
  route_key            = each.key
  target               = "integrations/${aws_apigatewayv2_integration.funcao.id}"
  authorization_type   = each.value == null ? "NONE" : "JWT"
  authorizer_id        = each.value == null ? null : aws_apigatewayv2_authorizer.crachas.id
  authorization_scopes = each.value == null ? null : [each.value]
}

resource "aws_apigatewayv2_integration" "funcao" {
  api_id                 = aws_apigatewayv2_api.clube.id
  integration_type       = "AWS_PROXY"
  integration_uri        = aws_lambda_alias.no_ar.invoke_arn
  payload_format_version = "2.0"
  timeout_milliseconds   = 6000
}
```

`null` é uma rota aberta: o cardápio pode ser visto sem login. As outras exigem o crachá. Essa lista é o que alguém lê para responder "o que está aberto para a internet?".

A seguir, [o login](/conceitos/api-serverless-na-aws-login-com-cognito).

> [!atencao] O número do cliente na rota
>
> `GET /clientes/812/assinatura` parece mais organizado. Aí alguém troca 812 por 813 e vê a casa dos outros, a menos que alguém se lembre de conferir, em **todas** as rotas, para sempre. Tire o número do endereço. Quem diz quem é a pessoa é o crachá.
