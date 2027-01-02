> [!definicao]
>
> O Step Functions tem dois tipos de fluxo, com o **mesmo desenho**. O **Standard** anota cada passo, dura até **um ano** e cobra por passo. O **Express** foi feito para correr: dura até **cinco minutos**, cobra por tempo e memória, e aguenta muito mais execuções. Você escolhe na criação e **não troca** depois.

> [!analogia] O diário de bordo e a catraca do metrô
>
> O capitão anota no **diário de bordo** tudo o que acontece na viagem: cada porto, cada hora. A viagem dura meses, e dali a um ano ainda se sabe o que houve. A **catraca** do metrô conta milhares de pessoas por hora. É rápida e barata. Mas pergunte a ela quem passou às 8h12, e ela não sabe.

```animacao
diario-e-catraca-aws
```

## Lado a lado

| | Standard | Express |
|---|---|---|
| Duração máxima | 1 ano | **5 minutos** |
| Cada passo roda | exatamente uma vez, fora as tentativas que você pediu | pode repetir o fluxo inteiro |
| Cobra por | transição | execução, tempo e memória |
| Histórico | no Step Functions, por 90 dias | só no [CloudWatch Logs](/conceitos/logs-e-logs-insights-no-cloudwatch), se você ligar |
| Espera por pessoa ou por job (`.sync`) | sim | não |
| Mapa distribuído | sim | só como filho |
| Continuar de onde falhou (*redrive*) | sim, por 14 dias | não |
| Devolver a resposta na hora | não | sim, no modo **síncrono** |

## Dois jeitos de chamar o Express

- **Assíncrono**: "comece" e vá embora. O fluxo roda **ao menos** uma vez. Se algo falhar por dentro, ele pode rodar de novo.
- **Síncrono**: "comece, e eu espero". O fluxo roda **no máximo** uma vez e devolve o resultado. Serve atrás de uma API.

O mesmo cálculo de desconto, como Express síncrono:

```json desconto.asl.json
{
  "QueryLanguage": "JSONata",
  "StartAt": "Somar",
  "States": {
    "Somar": {
      "Type": "Pass",
      "Output": { "total": "{% $sum($states.input.itens.(preco * qtd)) %}" },
      "Next": "Desconto"
    },
    "Desconto": {
      "Type": "Pass",
      "Output": {
        "total": "{% $states.input.total %}",
        "desconto": "{% $states.input.total >= 100 ? $round($states.input.total * 0.1, 2) : 0 %}"
      },
      "End": true
    }
  }
}
```

```py calcular.py
import boto3, json
from botocore.config import Config
# só no emulador: na AWS, use boto3.client("stepfunctions") e mais nada
sfn = boto3.client("stepfunctions", config=Config(inject_host_prefix=False))

arn = sfn.create_state_machine(
    name="desconto", type="EXPRESS", roleArn="arn:aws:iam::123456789012:role/fluxo",
    definition=open("desconto.asl.json").read())["stateMachineArn"]

r = sfn.start_sync_execution(stateMachineArn=arn, input=json.dumps(
    {"itens": [{"preco": 64.9, "qtd": 2}, {"preco": 8.5, "qtd": 3}]}))
print(r["status"], r["output"])
```

```text saída
SUCCEEDED {"total":155.3,"desconto":15.53}
```

A resposta veio na **mesma** chamada. No Standard, `start-execution` devolve só o número da execução, e é preciso perguntar depois. (Saída de um [emulador](/conceitos/emular-a-aws-no-computador-com-moto-e-localstack).)

## "Ao menos uma vez" morde

Um fluxo Express assíncrono cobra o cartão e depois manda o recibo. Por uma falha interna, a AWS roda o fluxo de novo. São **duas cobranças**.

No Standard, isso não acontece por conta da AWS. Por isso:

```ramos
Qual tipo?
Dinheiro, ou qualquer coisa que não pode repetir -> Standard
Espera por pessoa, por dias ou por um job longo -> Standard
Preciso ver o que houve com o pedido X no mês passado -> Standard
Milhares por segundo, curtos, e repetir não faz mal -> Express assíncrono
Uma API que junta três chamadas e responde -> Express síncrono
```

Nada impede de juntar: um Standard cuida do pedido e chama um Express para um trecho rápido.

## A conta

Um milhão de execuções por mês, com oito transições cada, no Standard:

```text Standard, 1 milhão de execuções de 8 passos
Step Functions Standard  8.000.000 transições  US$    300,00
------------------------------------------------------------
Total do mês                                   US$    300,00
```

No Express, são três parcelas: um valor por milhão de execuções, mais o tempo vezes a memória, em blocos de 64 MB. Um fluxo de meio segundo nesse volume costuma sair por uma **pequena fração** do valor acima. Ponha os seus números na [página de preços](https://aws.amazon.com/step-functions/pricing/).

Some a parte do Express que fica escondida: os registros. Sem eles, você não sabe de nada. Com **tudo** ligado, a conta do CloudWatch pode passar a do fluxo. Comece com o nível `ERROR`.

## Ligar o registro no Express

```hcl
resource "aws_sfn_state_machine" "desconto" {
  name       = "desconto"
  type       = "EXPRESS"
  role_arn   = aws_iam_role.fluxo.arn
  definition = file("desconto.asl.json")

  logging_configuration {
    level                  = "ERROR"
    include_execution_data = false # não grava dados do cliente
    log_destination        = "${aws_cloudwatch_log_group.fluxo.arn}:*"
  }
}
```

`include_execution_data = true` ajuda a investigar e grava **tudo** que passou, com CPF e endereço. Ligue em testes.

## O nome da execução protege

No Standard, dá para **escolher** o nome da execução. Use o número do pedido:

```bash duas.sh
arn=$(aws stepfunctions create-state-machine --name pedido \
  --role-arn arn:aws:iam::123456789012:role/fluxo --query stateMachineArn --output text \
  --definition '{"StartAt": "Fim", "States": {"Fim": {"Type": "Wait", "Seconds": 1, "End": true}}}')

aws stepfunctions start-execution --state-machine-arn $arn --name P-1042 \
  --input '{"total": 64.9}' --query executionArn --output text
sleep 2
aws stepfunctions start-execution --state-machine-arn $arn --name P-1042 \
  --input '{"total": 99.9}'
```

```text saída
arn:aws:states:sa-east-1:123456789012:execution:pedido:P-1042

aws: [ERROR]: An error occurred (ExecutionAlreadyExists) when calling the StartExecution operation: Execution Already Exists: 'arn:aws:states:sa-east-1:123456789012:execution:pedido:P-1042'
```

O segundo clique no botão foi **recusado**. No Express, essa proteção não existe: duas execuções com o mesmo nome rodam juntas.

> [!atencao] Escolher o Express pelo preço
>
> "É mais barato" e o fluxo de pagamento vai para o Express. Funciona por meses. Um dia, um cliente é cobrado em dobro, e não há histórico para explicar. O preço menor vem **de** abrir mão da garantia e da memória. Use onde elas não fazem falta.
