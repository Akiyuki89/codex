> [!definicao]
>
> O **EventBridge Scheduler** guarda agendamentos individuais: um horário, um destino e um texto. São até 10 milhões por região, número que pode aumentar. Cada um chama o destino **uma vez** e some.

> [!analogia] O bilhete do porteiro
>
> Você deixa com o porteiro: "sexta, 15h30, entregue **este** envelope no apartamento 31". Ele não abre o envelope nem pergunta o motivo. Para achar o bilhete depois, a etiqueta diz `visita 31, véspera`. Se o bilhete fosse identificado por um número sorteado, cancelar exigiria revirar a gaveta.

```animacao
envelope-do-porteiro-aws
```

## Criar

```py agenda.py
def marcar(visita, versao=1):
    """visita: id, telefone, quando (hora local, sem fuso) e fuso, como America/Sao_Paulo."""
    quando = datetime.fromisoformat(visita["quando"])
    agora = datetime.now(ZoneInfo(visita["fuso"])).replace(tzinfo=None)
    tabela.put_item(Item={**visita, "versao": versao, "estado": "marcada"})
    for nome, antes in ANTES.items():
        hora = quando - antes
        if hora <= agora:
            continue  # marcou para daqui a uma hora: não há véspera
        agendar(f"{visita['id']}-{nome}", hora, visita["fuso"], {"visita": visita["id"], "lembrete": nome, "versao": versao})

def agendar(nome, hora, fuso, corpo):
    pedido = dict(
        Name=nome, GroupName=GRUPO,
        ScheduleExpression=f"at({hora:%Y-%m-%dT%H:%M:%S})",
        ScheduleExpressionTimezone=fuso,
        FlexibleTimeWindow={"Mode": "FLEXIBLE", "MaximumWindowInMinutes": 5},
        ActionAfterCompletion="DELETE",
        Target={
            "Arn": os.environ["FILA_ARN"], "RoleArn": os.environ["PAPEL"], "Input": json.dumps(corpo),
            "RetryPolicy": {"MaximumRetryAttempts": 10, "MaximumEventAgeInSeconds": 3600},
            "DeadLetterConfig": {"Arn": os.environ["ERROS_ARN"]},
        },
    )
    try:
        relogio.create_schedule(**pedido)
    except relogio.exceptions.ConflictException:
        relogio.update_schedule(**pedido)
```

O que cada linha do pedido decide:

| Campo | Efeito |
|---|---|
| `Name` | montado com o número da visita: dá para achar e apagar sem guardar nada |
| `at(...)` com fuso | a hora **do cliente**; o serviço faz a conta |
| `FlexibleTimeWindow` | pode tocar em qualquer momento dos 5 minutos seguintes, e espalha o pico das 9h |
| `ActionAfterCompletion` | apaga depois de tocar; sem isso, os velhos ocupam a cota |
| `RetryPolicy` | tenta por uma hora; lembrete de ontem não interessa |
| `DeadLetterConfig` | o que não foi entregue fica guardado, com o motivo |

O `create` que encontra um nome repetido vira `update`. Assim, chamar duas vezes não cria dois despertadores.

## Como ficou

Uma visita em Manaus, às 9h de 12 de março, remarcada para o dia 14 às 15h30. E uma segunda visita, marcada e cancelada:

```text Os despertadores guardados, depois de cada passo
marcou para 12 de março, 9h, em Manaus:
  visita-31-duas-horas at(2030-03-12T07:00:00)  America/Manaus
  visita-31-vespera    at(2030-03-11T09:00:00)  America/Manaus
remarcou para o dia 14, 15h30:
  visita-31-duas-horas at(2030-03-14T13:30:00)  America/Manaus
  visita-31-vespera    at(2030-03-13T15:30:00)  America/Manaus
marcou e cancelou a visita 32:
  visita-31-duas-horas at(2030-03-14T13:30:00)  America/Manaus
  visita-31-vespera    at(2030-03-13T15:30:00)  America/Manaus
```

Ao remarcar, continuam sendo dois. A visita 32 não deixou rastro. Por dentro, um deles:

```json aws scheduler get-schedule
{
  "Name": "visita-31-vespera",
  "ScheduleExpression": "at(2030-03-13T15:30:00)",
  "ScheduleExpressionTimezone": "America/Manaus",
  "FlexibleTimeWindow": {
    "Mode": "FLEXIBLE",
    "MaximumWindowInMinutes": 5
  },
  "ActionAfterCompletion": "DELETE",
  "Target": {
    "Arn": "arn:aws:sqs:sa-east-1:123456789012:toques",
    "RoleArn": "arn:aws:iam::123456789012:role/quitanda-relogio",
    "DeadLetterConfig": {
      "Arn": "arn:aws:sqs:sa-east-1:123456789012:toques-erros"
    },
    "RetryPolicy": {
      "MaximumEventAgeInSeconds": 3600,
      "MaximumRetryAttempts": 10
    },
    "Input": "{\"visita\": \"visita-31\", \"lembrete\": \"vespera\", \"versao\": 2}"
  }
}
```

O `Input` é o envelope. Ele leva só o número da visita, o tipo e a **versão**. Nome, telefone e endereço ficam na tabela: assim um dado pessoal não fica meses guardado em outro serviço, e o texto usa sempre o telefone atual.

## Os papéis

```hcl infra/main.tf
# o papel que o relógio veste na hora de tocar
resource "aws_iam_role" "relogio" {
  name = "quitanda-relogio"
  assume_role_policy = jsonencode({
    Version = "2012-10-17"
    Statement = [{
      Effect    = "Allow"
      Action    = "sts:AssumeRole"
      Principal = { Service = "scheduler.amazonaws.com" }
      Condition = { StringEquals = { "aws:SourceAccount" = data.aws_caller_identity.eu.account_id, "aws:SourceArn" = aws_scheduler_schedule_group.lembretes.arn } }
    }]
  })
}

resource "aws_iam_role_policy" "relogio" {
  role   = aws_iam_role.relogio.id
  policy = jsonencode({ Version = "2012-10-17", Statement = [{ Effect = "Allow", Action = "sqs:SendMessage", Resource = [aws_sqs_queue.toques.arn, aws_sqs_queue.erros.arn] }] })
}
```

Há dois papéis na história, e a confusão entre eles é o erro mais comum:

- o **do relógio**, usado na hora do toque, que só pode pôr na fila;
- o **da API**, que cria despertadores e precisa de `iam:PassRole` para entregar o papel do relógio a eles.

Sem o `PassRole`, a criação falha com `AccessDenied`. Sem a permissão da fila, a criação **funciona**, e o toque some. Por isso existe o alarme de `InvocationDroppedCount`.

A condição `aws:SourceArn` só deixa o grupo de lembretes desta conta vestir o papel.

## O grupo

Os despertadores ficam em um **grupo**, como uma pasta. Ele separa os lembretes de outros agendamentos nas métricas e nas permissões. E, para desmontar o projeto, apagar o grupo apaga todos.

## Limites que aparecem

- **Criar**: a quantidade por segundo depende da região. Importar 200 mil visitas pede um ritmo controlado e nova tentativa em caso de `ThrottlingException`.
- **Tocar**: de 500 a mil por segundo, conforme a região. Acima disso, **atrasa**, mas não perde.
- **Precisão**: um minuto. Para contagem regressiva de leilão, o relógio precisa ser outro.

A seguir, [fuso, repetição e cancelamento](/conceitos/agenda-na-aws-fuso-horario-repeticao-e-cancelamento).

> [!atencao] Um despertador para tudo
>
> Um relatório às 7h para a empresa inteira é **um** agendamento repetido. Não crie um por funcionário. O despertador individual é para quando cada pessoa tem a própria hora.
