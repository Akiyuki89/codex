> [!definicao]
>
> Quando um pedido é pago, várias áreas querem saber: e-mail, separação, relatórios. O fluxo publica **um evento**, e cada área o recebe do seu jeito, sem que o pedido conheça nenhuma delas.

> [!analogia] O sino da feira
>
> Vendeu, toca o sino. Quem embala ouve e começa. Quem escreve o recibo ouve e escreve. O vendedor **não corre** de mesa em mesa avisando. Se amanhã o entregador também quiser ouvir, ele chega perto do sino, e o vendedor nem fica sabendo.

```animacao
sino-da-feira-aws
```

## O caminho

**Do pagamento ao e-mail**

```fluxo
EventBridge | recebe PedidoPago
Regra | escolhe quem se interessa por esse tipo
Fila SQS | guarda até alguém pegar; absorve o pico
Lambda | no máximo cinco ao mesmo tempo
SES | entrega o e-mail
```

```hcl infra/avisos.tf, do evento à fila
resource "aws_cloudwatch_event_rule" "pago" {
  name           = "pedido-pago"
  event_bus_name = aws_cloudwatch_event_bus.loja.name
  event_pattern  = jsonencode({ source = ["loja.pedidos"], detail-type = ["PedidoPago"] })
}

resource "aws_cloudwatch_event_target" "emails" {
  rule           = aws_cloudwatch_event_rule.pago.name
  event_bus_name = aws_cloudwatch_event_bus.loja.name
  arn            = aws_sqs_queue.emails.arn
}

resource "aws_sqs_queue" "emails" {
  name                       = "loja-emails"
  visibility_timeout_seconds = 60
  redrive_policy             = jsonencode({ deadLetterTargetArn = aws_sqs_queue.emails_ruins.arn, maxReceiveCount = 5 })
}
```

Por que a fila no meio, se o EventBridge chama a Lambda direto? Porque o SES tem **limite por segundo**. Na promoção, mil pedidos por minuto viram mil chamadas de uma vez. A fila espalha:

```hcl infra/avisos.tf, da fila à função
resource "aws_lambda_event_source_mapping" "emails" {
  event_source_arn        = aws_sqs_queue.emails.arn
  function_name           = aws_lambda_function.funcao["emails"].arn
  batch_size              = 10
  function_response_types = ["ReportBatchItemFailures"]
  scaling_config { maximum_concurrency = 5 } # o SES tem limite por segundo
}
```

## A função

```py funcoes/emails.py
def marcar(chave: str) -> bool:
    """Verdadeiro só para quem chegar primeiro com esta chave."""
    try:
        tabela.put_item(TableName=os.environ["ENVIADOS"], Item={"chave": {"S": chave}, "vence": {"N": str(int(time.time()) + 7 * 86400)}},
                        ConditionExpression="attribute_not_exists(chave)")
        return True
    except ClientError as e:
        if e.response["Error"]["Code"] == "ConditionalCheckFailedException":
            return False
        raise

def enviar(evento, _):
    falhas = []
    for recado in evento["Records"]:
        try:
            pedido = json.loads(recado["body"])["detail"]
            chave = f"pago#{pedido['pedido']}"
            if not marcar(chave):
                continue  # repetido: este e-mail já saiu
            try:
                correio.send_templated_email(
                    Source="Quitanda da Jandira <pedidos@quitanda.example>", Destination={"ToAddresses": [pedido["email"]]},
                    Template="pedido-pago", TemplateData=json.dumps({"pedido": pedido["pedido"][:8], "total": f"{pedido['total_centavos'] / 100:.2f}".replace(".", ",")}))
            except Exception:
                tabela.delete_item(TableName=os.environ["ENVIADOS"], Key={"chave": {"S": chave}})  # não saiu: a próxima tentativa pode
                raise
        except Exception as e:
            print(json.dumps({"nivel": "erro", "recado": recado["messageId"], "erro": str(e)}))
            falhas.append({"itemIdentifier": recado["messageId"]})
    return {"batchItemFailures": falhas}
```

**Não repetir.** O SQS e o EventBridge entregam **pelo menos** uma vez: às vezes, duas. Antes de enviar, a função tenta gravar a chave `pago#pedido`. Só quem grava primeiro envia. Se o envio falhar, a marca é apagada, e a próxima tentativa pode.

Sobra uma janela pequena: a função morre **entre** marcar e enviar. Nesse caso o e-mail não sai. Para um recibo, que também aparece no site, é aceitável. Para algo que não pode faltar, guarde "enviando" e "enviado" separados e confira os que pararam no meio.

**Não travar.** `batchItemFailures` devolve só as que falharam. Sem isso, uma mensagem ruim em dez faz as dez voltarem, e nove clientes recebem de novo.

Testado no emulador, com o caminho inteiro: o mesmo evento chegou cinco vezes para a Bia, e saiu **um** e-mail.

```json o que o SES recebeu
{
  "Source": "Quitanda da Jandira <pedidos@quitanda.example>",
  "Destination": { "ToAddresses": ["bia@exemplo.example"] },
  "Template": "pedido-pago",
  "TemplateData": { "pedido": "11111111", "total": "189,90" }
}
```

## Para não cair no spam

| O que | Para quê |
|---|---|
| Provar o domínio (DKIM) | o SES assina cada mensagem em nome da quitanda |
| SPF e DMARC no DNS | dizem aos outros servidores o que fazer com quem finge ser você |
| Sair do modo de teste | conta nova só envia para endereços confirmados; peça a liberação com antecedência |
| Ouvir devoluções e reclamações | continuar mandando para endereço morto derruba a reputação |

Separe os dois tipos de mensagem: **recibo** sai de `pedidos@`, e **promoção** de outro endereço, com link para sair da lista. Se alguém marcar a promoção como spam, o recibo continua chegando.

## Dados pessoais no evento

O evento leva o e-mail da pessoa, e o arquivo do EventBridge guarda por 30 dias. Há dois caminhos: mandar só o número do pedido, e cada área busca o resto; ou mandar o mínimo e ter prazo para apagar. Aqui escolhemos o segundo e deixamos de fora nome, endereço e telefone.

## O arquivo que salva o dia

```hcl infra/avisos.tf, guardar os eventos
resource "aws_cloudwatch_event_archive" "loja" {
  name             = "loja"
  event_source_arn = aws_cloudwatch_event_bus.loja.arn
  retention_days   = 30
}
```

A função de relatórios tinha um defeito na terça. Corrigida na quarta, você **repete** os eventos de terça só para ela. Sem o arquivo, aqueles dados não existiriam mais.

A seguir, [a Black Friday](/conceitos/loja-na-aws-aguentar-a-black-friday).

> [!atencao] Mandar o e-mail dentro do pedido
>
> A API grava o pedido e, em seguida, chama o SES. Um dia o SES demora, o navegador desiste, a pessoa clica de novo. O recibo, que é o **menos** importante, derrubou a venda. O que pode esperar sai por evento.
