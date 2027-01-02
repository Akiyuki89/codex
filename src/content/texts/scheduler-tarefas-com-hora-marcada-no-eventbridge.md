> [!definicao]
>
> O **EventBridge Scheduler** chama um serviço da AWS na hora que você marcar: uma vez, de tempos em tempos, ou por uma regra como "toda segunda às 8h". Não há servidor ligado esperando. Cada **agendamento** tem um horário, um destino e a mensagem que será entregue.

> [!analogia] O despertador com recado
>
> Não é só um despertador: é um que **fala**. "São oito horas: abra a loja e ligue a balança." Você pode ter um para todo dia e outro para **uma vez só**: "dia 14, 15h, buscar a Lia". E ele sabe em que **cidade** você está. Um despertador que toca no horário de Londres não serve para quem mora em Campinas.

```animacao
despertador-com-recado-aws
```

## As três formas

| Expressão | Quer dizer |
|---|---|
| `at(2027-01-14T15:00:00)` | uma vez, nessa data e hora |
| `rate(5 minutes)` | a cada cinco minutos |
| `cron(0 8 ? * MON-SAT *)` | de segunda a sábado, às 8h |

O `cron` da AWS tem **seis** campos, um a mais que o do Linux:

```text cron(minuto hora dia-do-mês mês dia-da-semana ano)
cron(0 8 ? * MON-SAT *)    segunda a sábado, 8h
cron(30 18 L * ? *)        último dia do mês, 18h30
cron(0/15 9-17 * * ? *)    a cada 15 minutos, das 9h às 17h45
```

O dia do mês e o da semana não podem ser ditos **juntos**: um deles leva `?`, "tanto faz". É o erro mais comum na primeira tentativa.

## Um aviso de manhã, e outro uma vez só

```bash
aws scheduler create-schedule --name abrir-a-loja \
  --schedule-expression "cron(0 8 ? * MON-SAT *)" \
  --schedule-expression-timezone America/Sao_Paulo \
  --flexible-time-window Mode=OFF \
  --target '{
    "Arn": "arn:aws:lambda:sa-east-1:123456789012:function:preparar-o-dia",
    "RoleArn": "arn:aws:iam::123456789012:role/agenda",
    "Input": "{\"loja\": \"centro\"}",
    "RetryPolicy": {"MaximumRetryAttempts": 3, "MaximumEventAgeInSeconds": 900},
    "DeadLetterConfig": {"Arn": "arn:aws:sqs:sa-east-1:123456789012:agenda-dlq"}
  }' >/dev/null

aws scheduler create-schedule --name retirada-P-1042 \
  --schedule-expression "at(2027-01-14T15:00:00)" \
  --schedule-expression-timezone America/Sao_Paulo \
  --flexible-time-window Mode=OFF \
  --action-after-completion DELETE \
  --target '{
    "Arn": "arn:aws:sqs:sa-east-1:123456789012:lembretes",
    "RoleArn": "arn:aws:iam::123456789012:role/agenda",
    "Input": "{\"pedido\": \"P-1042\", \"texto\": \"Sua cesta está pronta\"}"
  }' >/dev/null

aws scheduler list-schedules --query 'Schedules[].[Name,State]' --output text
```

```text saída
retirada-P-1042	ENABLED
abrir-a-loja	ENABLED
```

Quatro detalhes que fazem diferença:

- `RoleArn`: o agendador precisa de um papel que **possa** chamar o destino. Sem permissão, nada acontece e nada aparece na tela;
- `RetryPolicy`: o padrão é tentar por até 24 horas. Um "abra a loja" que chega às 23h não ajuda ninguém. Aqui, desistimos em 15 minutos;
- `DeadLetterConfig`: o que falhou vai para uma [fila](/conceitos/dead-letter-queue-no-sqs), com o motivo;
- `action-after-completion DELETE`: o agendamento de uma vez só se apaga depois. Sem isso, ele fica lá, contando no limite.

O comando criou os dois em um [emulador](/conceitos/emular-a-aws-no-computador-com-moto-e-localstack), que guarda o cadastro mas **não toca o alarme**.

## O fuso, na prática

Sem `schedule-expression-timezone`, o horário é em **UTC**. Este programa mostra quando o "8h" de cada fuso acontece em Campinas:

```py fuso.py
from datetime import datetime
from zoneinfo import ZoneInfo

casa = ZoneInfo("America/Sao_Paulo")
for dia in ("2027-01-15", "2027-07-15"):
    for fuso in ("UTC", "America/Sao_Paulo", "America/New_York"):
        t = datetime.fromisoformat(f"{dia} 08:00").replace(tzinfo=ZoneInfo(fuso))
        print(f"{dia}  8h em {fuso:18} = {t.astimezone(casa):%Hh} na loja")
```

O resultado:

```text saída
2027-01-15  8h em UTC                = 05h na loja
2027-01-15  8h em America/Sao_Paulo  = 08h na loja
2027-01-15  8h em America/New_York   = 10h na loja
2027-07-15  8h em UTC                = 05h na loja
2027-07-15  8h em America/Sao_Paulo  = 08h na loja
2027-07-15  8h em America/New_York   = 09h na loja
```

O 8h em UTC abre a loja às **cinco da manhã**. E Nova York muda no meio do ano, por causa do horário de verão de lá. O Scheduler acompanha essas mudanças sozinho, se você der o **nome** do fuso, e não um "-3".

## A janela flexível

Mil relatórios marcados para 8h em ponto batem no banco juntos. Com `Mode=FLEXIBLE` e `MaximumWindowInMinutes=15`, cada um sai em um momento dentro dos quinze minutos. Use para tudo que não precisa de hora exata.

## Números e custo

- Precisão de **um minuto**: marcado para 15h00, toca entre 15h00m00 e 15h00m59.
- Até **10 milhões** de agendamentos por região, e dá para pedir mais.
- Entrega pelo menos uma vez: **pode** tocar duas. Quem recebe confere se já fez, com [idempotência](/conceitos/idempotencia).

```text 100 mil lembretes por mês
EventBridge Scheduler, disparos  100.000 disparos  US$      0,17
----------------------------------------------------------------
Total do mês                                       US$      0,17
```

Há uma cota gratuita todo mês, na casa dos milhões, que cobre a maioria dos projetos pequenos: veja a [página de preços](https://aws.amazon.com/eventbridge/pricing/).

## Regra agendada, o jeito antigo

O barramento clássico também aceita regras com `cron`. Elas continuam funcionando, só em UTC, sem "uma vez só" e com limite de 300 por barramento. Para agendamento novo, use o Scheduler.

## Quando não usar

- **Menos de um minuto** de precisão, como um leilão que fecha no segundo certo.
- **Esperar dentro de um processo**: "se não pagar em 15 minutos, cancele". O [Step Functions](/conceitos/desenhar-um-fluxo-de-estados-no-step-functions) tem um passo de espera.
- **Atraso curto de uma mensagem**, até 15 minutos: a fila SQS já sabe [atrasar](/conceitos/filas-standard-e-fifo-no-sqs).

> [!atencao] O lembrete do pedido cancelado
>
> O cliente cancelou na terça. Na quinta, às 15h, chega "sua cesta está pronta". Ninguém apagou o agendamento. Dê a ele um nome que você consiga **refazer** (`retirada-P-1042`), apague no cancelamento e, por segurança, confira a situação do pedido na hora de enviar.
