> [!definicao]
>
> No Step Functions, o que fazer quando um passo falha fica escrito **no desenho**, e não no código. O **Retry** diz quais erros merecem outra tentativa, quantas e com que intervalo. O **Catch** diz para onde ir quando as tentativas acabam. Sem nenhum dos dois, qualquer erro derruba a execução inteira.

> [!analogia] Ligar de novo para o dentista
>
> O telefone deu **ocupado**? Você liga daqui a um minuto. Depois, em dois, em quatro. Uma hora atende. Mas se a voz diz "**este número não existe**", ligar mais dez vezes é perda de tempo: procura-se outro dentista. E ninguém fica com o telefone no ouvido por três dias esperando **chamar**.

```animacao
telefone-do-dentista-aws
```

## O passo que falha duas vezes

A função `cobrar` chama a empresa do cartão. Para o teste, ela falha por rede nas duas primeiras tentativas, e recusa qualquer cartão terminado em 0:

```py cobrar.py
class FalhaDeRede(Exception): pass
class CartaoRecusado(Exception): pass

def tratar(event, context):
    if event["cartao"].endswith("0"):
        raise CartaoRecusado("sem limite")
    if event["tentativa"] < 2:
        raise FalhaDeRede(f"sem resposta na tentativa {event['tentativa'] + 1}")
    return {"cobranca": "C-77"}
```

```json cobranca.asl.json
{
  "QueryLanguage": "JSONata",
  "StartAt": "Cobrar",
  "States": {
    "Cobrar": {
      "Type": "Task",
      "Resource": "arn:aws:states:::lambda:invoke",
      "Arguments": {
        "FunctionName": "cobrar",
        "Payload": {
          "cartao": "{% $states.input.cartao %}",
          "tentativa": "{% $states.context.State.RetryCount %}"
        }
      },
      "TimeoutSeconds": 30,
      "Retry": [
        {
          "ErrorEquals": ["FalhaDeRede", "Lambda.TooManyRequestsException", "Lambda.ServiceException"],
          "IntervalSeconds": 1,
          "BackoffRate": 2,
          "MaxAttempts": 4,
          "MaxDelaySeconds": 30
        }
      ],
      "Catch": [
        {
          "ErrorEquals": ["CartaoRecusado"],
          "Output": "{% { 'motivo': $parse($states.errorOutput.Cause).errorMessage } %}",
          "Next": "PedirOutroCartao"
        },
        { "ErrorEquals": ["States.ALL"], "Next": "ChamarAlguem" }
      ],
      "Output": "{% $states.result.Payload %}",
      "Next": "Pago"
    },
    "Pago": { "Type": "Succeed" },
    "PedirOutroCartao": { "Type": "Pass", "End": true },
    "ChamarAlguem": { "Type": "Fail", "Error": "CobrancaParada", "Cause": "ver o registro" }
  }
}
```

```text cartão bom, rede ruim
 0.0 s  entrou em Cobrar
 0.0 s  tentou
 0.5 s  falhou: FalhaDeRede
 1.5 s  tentou
 1.5 s  falhou: FalhaDeRede
 3.5 s  tentou
 3.6 s  entrou em Pago
SUCCEEDED {"cobranca":"C-77"}
```

As esperas foram de **um** e depois **dois** segundos: é o `BackoffRate: 2` dobrando o intervalo. Na terceira tentativa, passou. Nenhum código fez isso: só o desenho.

```text cartão recusado
 0.0 s  entrou em Cobrar
 0.0 s  tentou
 0.0 s  falhou: CartaoRecusado
 0.0 s  entrou em PedirOutroCartao
SUCCEEDED {"motivo":"sem limite"}
```

Aqui não houve nova tentativa. Cartão sem limite não ganha limite em dois segundos. O `Catch` mandou para outro caminho, e a execução terminou **bem**: pedir outro cartão é parte do processo. (As duas rodaram em um [emulador](/conceitos/emular-a-aws-no-computador-com-moto-e-localstack).)

## Os campos do Retry

| Campo | Significa | Se faltar |
|---|---|---|
| `ErrorEquals` | quais erros | obrigatório |
| `IntervalSeconds` | espera antes da 1ª repetição | 1 |
| `BackoffRate` | por quanto multiplicar a espera | 2 |
| `MaxAttempts` | quantas **repetições**, fora a primeira | 3 |
| `MaxDelaySeconds` | teto da espera | sem teto |
| `JitterStrategy` | `FULL` sorteia a espera | sem sorteio |

Ligue o `FULL` quando muitas execuções podem falhar **juntas**. Sem ele, mil pedidos voltam a bater na porta no mesmo segundo. O motivo está em [retry, backoff e jitter](/conceitos/retry-backoff-e-jitter-segundo-a-aws).

## Os nomes que já vêm prontos

| Erro | Quando |
|---|---|
| `States.Timeout` | passou do `TimeoutSeconds` |
| `States.HeartbeatTimeout` | o trabalhador parou de dar sinal |
| `States.TaskFailed` | qualquer falha da tarefa, menos o timeout |
| `States.Permissions` | o papel do fluxo não pode chamar aquilo |
| `States.ALL` | quase todos; sozinho e no fim da lista |
| `States.DataLimitExceeded` | passou de 256 KB; o `States.ALL` **não** pega |

Nos erros da Lambda, o nome é o da **exceção** do seu código. Por isso vale criar `CartaoRecusado` em vez de lançar um erro genérico.

A ordem da lista conta: a primeira regra que combina é a usada.

## Sem prazo, espera-se um ano

Nas chamadas comuns, a AWS põe um prazo próprio. Mas um passo que espera uma [senha de volta](/conceitos/esperar-uma-pessoa-aprovar-no-step-functions) ou o fim de um trabalho longo fica parado **até o limite da execução**, que é de um ano. Ponha um `TimeoutSeconds` seu em todo `Task`: você sabe quanto aquele passo deveria demorar.

Para trabalhos longos, use também o `HeartbeatSeconds`: o trabalhador precisa dar sinal de vida a cada tanto. Ele percebe em um minuto o que o prazo só perceberia em três horas.

## Redrive: continuar de onde parou

A execução falhou no passo 7 de 9, por uma permissão que faltava. Você conserta e manda continuar:

```bash
aws stepfunctions redrive-execution \
  --execution-arn arn:aws:states:sa-east-1:123456789012:execution:pedido:P-1042
```

Os seis primeiros passos **não** rodam de novo. Vale por **14 dias** depois da falha, só no [Standard](/conceitos/standard-e-express-no-step-functions). Ele usa o desenho **antigo**: se o erro era no desenho, comece outra execução. (Este comando fica para a sua conta.)

## Quanto custa tentar

Cada repetição conta como mais uma transição. Cem mil execuções com três repetições cada:

```text só as repetições
Step Functions Standard  300.000 transições  US$     11,25
----------------------------------------------------------
Total do mês                                 US$     11,25
```

> [!atencao] Repetir o que não pode
>
> O `Retry` com `States.ALL` na cobrança parece cuidadoso. Mas o pior erro é o de **rede**: a cobrança foi feita, e só a resposta se perdeu. Repetir cobra duas vezes. Mande um número único, como `P-1042`, para a empresa do cartão reconhecer a repetição. Isso é [idempotência](/conceitos/idempotencia), e vem **antes** do Retry.
