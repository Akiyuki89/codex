> [!definicao]
>
> Aqui os eventos entram e viram dados limpos. São dois caminhos ligados ao mesmo barramento: um **junta e guarda** tudo para o relatório, e o outro **reage** às entregas que falharam.

> [!analogia] A peneira do pedreiro
>
> A areia chega do caminhão com pedra, folha e um pedaço de madeira. O pedreiro joga na **peneira**. A areia fina passa. A pedra fica na bandeja, e ele olha: às vezes é lixo, às vezes é a aliança de alguém. Ninguém joga a bandeja fora sem olhar.

```animacao
peneira-e-pedras-aws
```

## Publicar

```py publicar.py
def avisar(mudancas):
    """Manda até 10 por chamada e devolve os que não entraram."""
    sobraram = []
    for n in range(0, len(mudancas), 10):
        parte = mudancas[n:n + 10]
        r = eventos.put_events(Entries=[{"EventBusName": "entregas", "Source": "quitanda.painel", "DetailType": "EntregaMudou",
                                         "Detail": json.dumps(m, ensure_ascii=False)} for m in parte])
        sobraram += [m for m, e in zip(parte, r["Entries"]) if "ErrorCode" in e]
    return sobraram
```

A chamada aceita até 10 eventos e pode **aceitar uns e recusar outros**, com resposta de sucesso. Quem não olha `ErrorCode` perde eventos em silêncio, sempre no dia mais movimentado.

## Dividir

```hcl barramento.tf
# ouvinte 1: tudo vai para o relatório
resource "aws_cloudwatch_event_rule" "relatorio" {
  name           = "relatorio"
  event_bus_name = aws_cloudwatch_event_bus.entregas.name
  event_pattern  = jsonencode({ "source" = ["quitanda.painel"], "detail-type" = ["EntregaMudou"] })
}

# ouvinte 2: só as que falharam vão para o reagendamento
resource "aws_cloudwatch_event_rule" "reagendar" {
  name           = "reagendar"
  event_bus_name = aws_cloudwatch_event_bus.entregas.name
  event_pattern = jsonencode({
    "source" = ["quitanda.painel"], "detail-type" = ["EntregaMudou"]
    "detail" = { "situacao" = ["falhou"] }
  })
}

resource "aws_cloudwatch_event_target" "reagendar" {
  rule           = aws_cloudwatch_event_rule.reagendar.name
  event_bus_name = aws_cloudwatch_event_bus.entregas.name
  arn            = aws_sqs_queue.reagendar.arn
  dead_letter_config { arn = aws_sqs_queue.sem_destino.arn }
}
```

Uma regra pega todos, a outra só `falhou`. O `dead_letter_config` guarda o evento que o barramento não conseguir entregar nem depois das novas tentativas: uma fila apagada, uma permissão retirada.

## Limpar

O Firehose junta um punhado de eventos e chama a função. Ela devolve **todos**, cada um com uma etiqueta:

```py limpar.py
def um(registro):
    saida = {"recordId": registro["recordId"], "data": registro["data"]}
    try:
        linha = virar_linha(json.loads(base64.b64decode(registro["data"])))
    except (ValueError, KeyError, TypeError) as erro:
        print(json.dumps({"ruim": registro["recordId"], "motivo": repr(erro)}))
        return {**saida, "result": "ProcessingFailed"}
    if linha is None:
        return {**saida, "result": "Dropped"}
    dados = json.dumps(linha, ensure_ascii=False) + "\n"
    return {**saida, "result": "Ok", "data": base64.b64encode(dados.encode()).decode()}

def virar_linha(e):
    d = e["detail"]
    if d.get("teste"):
        return None
    if d["situacao"] not in SITUACOES:
        raise ValueError(f"situação desconhecida: {d['situacao']}")
    quando = datetime.fromisoformat(d["quando"])
    if quando.tzinfo is None:
        raise ValueError("hora sem fuso")
    # só o que o relatório usa: nome e endereço do cliente ficam para trás
    return {"evento": e["id"], "entrega": int(d.get("entrega") or d["numero"]), "situacao": d["situacao"], "motivo": d.get("motivo"),
            "cidade": d["cidade"].strip().title(), "entregador": d["entregador"],
            "quando": quando.astimezone(timezone.utc).strftime("%Y-%m-%d %H:%M:%S")}
```

```ramos
O que fazer com este evento?
Tem tudo e faz sentido -> Ok: segue, já limpo
É um teste da equipe -> Dropped: some, de propósito
Falta campo ou tem valor estranho -> ProcessingFailed: vai para a pasta de erros
```

Três decisões escondidas nessas linhas:

- **`strip().title()`**: o painel manda "campinas " e "Campinas". Sem isso, o relatório teria duas cidades.
- **Hora em UTC**: guardada sem fuso, e sempre o mesmo. Hora sem fuso é recusada, porque adivinhar erra por três horas.
- **Nome e endereço não passam.** O relatório não precisa deles.

Não tente "ajeitar" o que está errado. Um valor inventado pela limpeza vira um número errado que ninguém encontra.

## Um dia de eventos

Cinco mudanças passaram pelo barramento em um [emulador](/conceitos/emular-a-aws-no-computador-com-moto-e-localstack). Uma delas é um teste:

```text as etiquetas que a função deu
Ok: 4   Dropped: 1   ProcessingFailed: 0
```

```json o que ficou para o relatório
{"evento": "bd9de09e…", "entrega": 812, "situacao": "saiu", "motivo": null, "cidade": "Campinas", "entregador": "ana", "quando": "2027-01-08 11:12:00"}
{"evento": "227800eb…", "entrega": 812, "situacao": "saiu", "motivo": null, "cidade": "Campinas", "entregador": "ana", "quando": "2027-01-08 11:12:00"}
{"evento": "ef174a1c…", "entrega": 813, "situacao": "saiu", "motivo": null, "cidade": "Santos", "entregador": "gil", "quando": "2027-01-08 11:15:00"}
{"evento": "dd1c1f57…", "entrega": 813, "situacao": "saiu", "motivo": null, "cidade": "Santos", "entregador": "gil", "quando": "2027-01-08 11:15:00"}
{"evento": "eaeb9364…", "entrega": 812, "situacao": "entregue", "motivo": null, "cidade": "Campinas", "entregador": "ana", "quando": "2027-01-08 11:51:00"}
{"evento": "f02e41ff…", "entrega": 812, "situacao": "entregue", "motivo": null, "cidade": "Campinas", "entregador": "ana", "quando": "2027-01-08 11:51:00"}
{"evento": "49cb9962…", "entrega": 813, "situacao": "falhou", "motivo": "ninguém em casa", "cidade": "Santos", "entregador": "gil", "quando": "2027-01-08 12:40:00"}
{"evento": "fcc9064d…", "entrega": 813, "situacao": "falhou", "motivo": "ninguém em casa", "cidade": "Santos", "entregador": "gil", "quando": "2027-01-08 12:40:00"}
```

O emulador não chama a função de limpeza por dentro do Firehose nem converte para Parquet. Um pequeno programa fez esse papel, no formato da documentação. Na AWS, as linhas só aparecem quando o malote fecha: 15 minutos, neste projeto.

## Guardar

```hcl relatorio.tf
resource "aws_kinesis_firehose_delivery_stream" "relatorio" {
  name        = "rastro"
  destination = "extended_s3"

  extended_s3_configuration {
    role_arn            = aws_iam_role.firehose.arn
    bucket_arn          = aws_s3_bucket.rastro.arn
    prefix              = "eventos/dia=!{timestamp:yyyy-MM-dd}/"
    error_output_prefix = "erros/!{firehose:error-output-type}/!{timestamp:yyyy-MM-dd}/"
    custom_time_zone    = "America/Sao_Paulo"
    buffering_size      = 128
    buffering_interval  = 900

    processing_configuration {
      enabled = true
      processors {
        type = "Lambda"
        parameters {
          parameter_name  = "LambdaArn"
          parameter_value = "${aws_lambda_function.rastro["limpar"].arn}:$LATEST"
        }
      }
    }

    # as linhas em JSON viram Parquet, seguindo as colunas da tabela do Glue
    data_format_conversion_configuration {
      input_format_configuration {
        deserializer {
          open_x_json_ser_de {}
        }
      }
      output_format_configuration {
        serializer {
          parquet_ser_de { compression = "SNAPPY" }
        }
      }
      schema_configuration {
        role_arn      = aws_iam_role.firehose.arn
        database_name = aws_glue_catalog_database.rastro.name
        table_name    = aws_glue_catalog_table.eventos.name
      }
    }
  }
}
```

- **128 MB ou 15 minutos**, o que vier primeiro. Arquivo pequeno demais deixa a consulta lenta.
- **`custom_time_zone`**: sem ele, a pasta do dia vira às 21h de Brasília, e as entregas da noite caem no dia seguinte.
- A pasta é o dia em que o evento **chegou**. Um celular que ficou sem sinal pode entregar hoje um evento de ontem. O texto sobre [consultas](/conceitos/eventos-na-aws-consultar-com-athena) trata disso.

## Reagir

```py reagendar.py
def receber(evento, _):
    ruins = []
    for m in evento["Records"]:
        try:
            marcar(json.loads(m["body"]))
        except Exception as erro:
            print(json.dumps({"falhou": m["messageId"], "motivo": repr(erro)}))
            ruins.append({"itemIdentifier": m["messageId"]})
    return {"batchItemFailures": ruins}

def marcar(e):
    d = e["detail"]
    dia = proximo_dia(datetime.fromisoformat(d["quando"]).date())
    try:
        tabela.put_item(Item={"evento": e["id"], "entrega": int(d.get("entrega") or d["numero"]), "dia": dia.isoformat(), "motivo": d.get("motivo", "sem motivo")},
                        ConditionExpression="attribute_not_exists(evento)")
    except tabela.meta.client.exceptions.ConditionalCheckFailedException:
        print(json.dumps({"repetido": e["id"]}))
```

```text a entrega remarcada: número, novo dia e motivo
813	2027-01-09	ninguém em casa
```

A chave da tabela é o **número do evento**. Se o mesmo aviso chegar duas vezes, a segunda gravação encontra a primeira e não faz nada. E `batchItemFailures` devolve à fila só as mensagens ruins, e não o lote inteiro: [falhas parciais](/conceitos/processar-lotes-e-falhas-parciais-na-lambda).

A seguir, [as perguntas em SQL](/conceitos/eventos-na-aws-consultar-com-athena).

> [!atencao] A pasta de erros que ninguém abre
>
> `ProcessingFailed` não perde o evento. Ele fica em `erros/`, guardado, esperando alguém. Sem alarme, espera para sempre, e o relatório fica um pouco menor a cada dia, com cara de certo. O alarme de linhas recusadas deste projeto existe por causa disso.
