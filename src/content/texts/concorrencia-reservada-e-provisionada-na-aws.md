> [!definicao]
>
> A Lambda tem duas opções com nomes parecidos e fins diferentes. A **concorrência reservada** separa uma parte da cota da conta para uma função, e ao mesmo tempo a **limita**. A **provisionada** mantém cópias **ligadas e prontas**, para ninguém esperar a [partida a frio](/conceitos/cold-start-da-lambda).

> [!analogia] As mesas do restaurante
>
> **Reservar** dez mesas para a festa garante que ninguém mais sente nelas. Não custa nada, e a festa não pode passar de dez. Mas a cozinha só acende o fogo quando os convidados chegam. **Deixar servido** é outra coisa: pratos quentes na mesa às oito em ponto. Isso se paga, mesmo se ninguém vier.

```animacao
mesas-reservadas-aws
```

## Lado a lado

| | Reservada | Provisionada |
| --- | --- | --- |
| Resolve | uma função atropelando as outras, ou o banco | demora na primeira resposta |
| Custa | nada | por hora, usada ou não |
| Vale para | a função inteira | uma versão ou um alias |
| Passou do número | erro 429 | vai para o modo comum, com partida a frio |
| Com zero | a função **para** | não se aplica |

## A cota é um bolo

A conta tem 1.000 execuções simultâneas por região, somando todas as funções. Reservar é cortar uma fatia, e ela **some** do bolo mesmo sem uso:

```text Antes e depois de reservar
conta: 1.000
  pagamentos        reserva 200   →  sempre tem 200, nunca passa de 200
  relatorios        reserva  20   →  nunca passa de 20
  todas as outras   dividem  780
```

A AWS obriga a deixar **100** sem dono. O erro de quem tenta passar disso está em [limites que aparecem em produção](/conceitos/limites-que-aparecem-em-producao-na-aws).

Quanto reservar? Chamadas por segundo vezes duração, com folga:

```text Pagamentos
60 por segundo × 0,8 s = 48 ao mesmo tempo      reserve 100
```

## Três usos da reservada

```ramos
O que você quer evitar?
Que o relatório derrube o pagamento -> Reserve um teto baixo no relatório
Que mil cópias esgotem o banco -> Teto igual às conexões que o banco aguenta
Que a função continue rodando agora -> Reserve zero, é o freio de mão
```

Se a função lê uma fila SQS, prefira o **teto do gatilho**, `MaximumConcurrency`. Ele faz a fila esperar. O teto da função faz a Lambda **recusar** leituras, e a mensagem recusada muitas vezes pode ir parar na [fila de mortos](/conceitos/dead-letter-queue-no-sqs) sem nunca ter sido lida. Usando os dois, o da função precisa ser igual ou maior.

## Provisionar

```py funcao.py
import os

def handler(evento, contexto):
    return os.environ["AWS_LAMBDA_INITIALIZATION_TYPE"]
```

Primeiro, o engano mais comum: pedir no rascunho.

```bash
aws lambda put-provisioned-concurrency-config --function-name quitanda-caixa \
  --qualifier '$LATEST' --provisioned-concurrent-executions 1
```

```text saída
aws: [ERROR]: An error occurred (InvalidParameterValueException) when calling the PutProvisionedConcurrencyConfig operation: Provisioned Concurrency Configs cannot be applied to unpublished function versions.
```

Ela precisa de uma [versão ou de um alias](/conceitos/versoes-aliases-e-publicacao-gradual-na-lambda), porque uma cópia pronta tem de ter código que não muda:

```bash provisionar.sh
F=quitanda-caixa
V=$(aws lambda publish-version --function-name $F --query Version --output text)
aws lambda create-alias --function-name $F --name producao --function-version $V >/dev/null

aws lambda put-provisioned-concurrency-config --function-name $F \
  --qualifier producao --provisioned-concurrent-executions 1 --query Status --output text

until [ "$(aws lambda get-provisioned-concurrency-config --function-name $F \
  --qualifier producao --query Status --output text)" = READY ]; do sleep 2; done

aws lambda invoke --function-name $F:producao pronta.json >/dev/null
aws lambda invoke --function-name $F comum.json >/dev/null
echo "pelo alias:     $(cat pronta.json)"
echo "pelo nome puro: $(cat comum.json)"
```

```text saída
IN_PROGRESS
pelo alias:     "provisioned-concurrency"
pelo nome puro: "on-demand"
```

A variável `AWS_LAMBDA_INITIALIZATION_TYPE` conta de onde veio a cópia. A segunda linha é a armadilha: quem chama a função **sem o alias** não usa nenhuma das cópias que você está pagando. Confira o endereço no API Gateway e nos gatilhos. (As respostas vêm de um [emulador](/conceitos/emular-a-aws-no-computador-com-moto-e-localstack).)

## Só na hora do movimento

A quitanda vende das 8h às 20h. Pagar a madrugada é desperdício. O *Application Auto Scaling* muda o número por horário:

```bash agenda.sh
ALVO="--service-namespace lambda --resource-id function:quitanda-caixa:producao
  --scalable-dimension lambda:function:ProvisionedConcurrency"

aws application-autoscaling register-scalable-target $ALVO \
  --min-capacity 0 --max-capacity 20 >/dev/null

agendar() {
  aws application-autoscaling put-scheduled-action $ALVO --scheduled-action-name $1 \
    --schedule "$2" --timezone America/Sao_Paulo \
    --scalable-target-action MinCapacity=$3,MaxCapacity=$3
}
agendar abrir  "cron(45 7 * * ? *)" 10
agendar fechar "cron(0 20 * * ? *)" 0

aws application-autoscaling describe-scheduled-actions --service-namespace lambda --output text \
  --query 'ScheduledActions[].[ScheduledActionName,Schedule,ScalableTargetAction.MinCapacity]'
```

```text saída
abrir	cron(45 7 * * ? *)	10
fechar	cron(0 20 * * ? *)	0
```

Comece **antes** da hora: preparar as cópias leva de segundos a alguns minutos. Há também o ajuste por uso, que persegue 70% de ocupação. Ele reage em minutos, e serve para subida lenta, não para o minuto zero da promoção.

## Quanto custa

Dez cópias de 1 GB, o mês inteiro e só das 8h às 20h:

```text O mês inteiro
Lambda, concorrência provisionada  26.280.000 GB-s  US$    174,43
-----------------------------------------------------------------
Total do mês                                        US$    174,43
```

```text Doze horas por dia
Lambda, concorrência provisionada  13.140.000 GB-s  US$     87,21
-----------------------------------------------------------------
Total do mês                                        US$     87,21
```

Preços de São Paulo em 1º de janeiro de 2027. Falta somar as chamadas e o tempo de execução, que na cópia provisionada tem uma tarifa própria, mais baixa que a comum. Confira as duas na página de preços. Com as cópias ocupadas boa parte do tempo, o total pode até ficar **menor** que no modo comum. Com as cópias paradas, é só um aluguel.

## O que observar

| Métrica | O que conta |
| --- | --- |
| `ProvisionedConcurrencySpilloverInvocations` | quantas chamadas passaram do número e pegaram cópia fria |
| `ProvisionedConcurrencyUtilization` | se você está pagando por cópia parada |
| `ClaimedAccountConcurrency` | quanto do bolo já tem dono |
| `Throttles` | quantas foram recusadas |

A AWS sugere provisionar o pico que você mede mais **10%**.

> [!atencao] Provisionada e SnapStart não andam juntas
>
> São dois remédios para a mesma dor, e a AWS recusa os dois na mesma versão. Comece pelo que é grátis: pacote menor e mais memória. Depois o [SnapStart](/conceitos/snapstart-na-lambda), se a linguagem aceitar. A provisionada fica para quem ainda precisa de resposta garantida.
