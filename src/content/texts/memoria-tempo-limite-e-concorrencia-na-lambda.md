> [!definicao]
>
> Três ajustes acompanham toda função [Lambda](/conceitos/gatilhos-da-lambda). A **memória**, que também decide o processador. O **tempo limite**, depois do qual a AWS interrompe a execução. E a **concorrência**, que é quantas chamadas podem acontecer no mesmo instante.

> [!analogia] O fogão da marmita
>
> A Jandira escolhe o **fogão**: duas bocas ou seis. O de seis custa mais por hora, e termina em um terço do tempo. O **timer** na parede tira a panela do fogo na hora marcada, pronta ou não. E a **cozinha** tem lugar para dez pessoas. A décima primeira espera do lado de fora, por melhor que seja o fogão.

```animacao
fogao-e-timer-aws
```

## Memória é também processador

Você escolhe de 128 MB a 10.240 MB. O processador vem junto, na proporção: com **1.769 MB** a função tem um vCPU inteiro. Com 128 MB, tem cerca de 7% dele.

A cobrança é memória vezes tempo. Uma função que só faz conta fica mais rápida na mesma medida em que fica mais cara por segundo:

```py memoria.py
from math import floor

def segundos(mb, conta=0.4, espera=0.1):
    """conta: segundos de processador com 1 vCPU. espera: banco e rede, que não mudam."""
    return conta / min(1, mb / 1769) + espera

print("memória   duração   custo de 1 milhão de chamadas")
for mb in (128, 512, 1024, 1769, 3008):
    s = segundos(mb)
    preco = f"{mb/1024 * s * 1e6 * 0.0000133334:.2f}".replace(".", ",")
    print(f"{mb:>5} MB  {s*1000:>5.0f} ms   US$ {preco:>6}")
```

O resultado:

```text saída
memória   duração   custo de 1 milhão de chamadas
  128 MB   5628 ms   US$   9,38
  512 MB   1482 ms   US$   9,88
 1024 MB    791 ms   US$  10,55
 1769 MB    500 ms   US$  11,52
 3008 MB    500 ms   US$  19,58
```

É um modelo, com uma função que gasta 0,4 segundo de processador. Leia as linhas: de 128 para 1.769 MB, a resposta caiu de quase 6 segundos para meio, e o preço subiu uns 20%. Acima de um vCPU, um programa que usa um processador só **não acelera mais**, e a conta sobe à toa.

Função que passa o tempo esperando o banco não ganha com memória. Para achar o ponto na sua, há uma ferramenta aberta, a *AWS Lambda Power Tuning*. Ela roda a função em vários tamanhos e desenha a curva.

## Tempo limite

```py lenta.py
import time

def handler(evento, contexto):
    print("faltam", contexto.get_remaining_time_in_millis() > 500)
    time.sleep(evento.get("demora", 0))
    return "terminei"
```

Com o limite em 1 segundo, pedimos uma tarefa de 3:

```bash chamar.sh
aws lambda invoke --function-name quitanda-lenta \
  --cli-binary-format raw-in-base64-out --payload '{"demora": 3}' \
  resposta.json --query '[StatusCode,FunctionError]' --output text
cat resposta.json
```

```text saída
200	Unhandled
{"errorMessage":"… Task timed out after 1.00 seconds"}
```

Repare no **200** ao lado de `Unhandled`. O 200 diz que a Lambda recebeu o pedido. Quem olha só o código HTTP acha que deu certo.

O limite vai até **30 minutos**. Não ponha o máximo "por garantia": se o banco parar de responder, cada chamada fica presa, e cobrada, até o fim. Use umas três vezes o tempo normal.

Os limites se encaixam, do lado de fora para dentro:

**Cada um menor que o anterior**

```fluxo
Cliente | desiste em 30 segundos
API Gateway | 29 segundos por padrão
Lambda | 20 segundos
Chamada ao banco ou a outra API | 5 segundos, com uma nova tentativa
```

Se o de dentro for maior, a função continua trabalhando para quem já foi embora.

## Concorrência

```text A conta
concorrência = chamadas por segundo × duração em segundos
```

Cem chamadas por segundo, com 200 ms cada, ocupam 20 cópias. Com o banco lento e 3 segundos cada, ocupam **300**. O número de clientes não mudou.

A conta nova da AWS começa com um limite baixo, que sobe com o uso; o padrão é de 1.000 por região, **somando todas as funções**. Uma função sem freio pode deixar as outras sem lugar. O freio é a **concorrência reservada**:

```bash reservar.sh
aws lambda put-function-concurrency --function-name quitanda-lenta \
  --reserved-concurrent-executions 1 --output text
aws lambda invoke --function-name quitanda-lenta --cli-binary-format raw-in-base64-out \
  --payload '{"demora": 5}' um.json >/dev/null &
sleep 2
aws lambda invoke --function-name quitanda-lenta dois.json
wait
```

```text Duas chamadas ao mesmo tempo, com um lugar só
1
aws: [ERROR]: An error occurred (TooManyRequestsException) when calling the Invoke operation (reached max retries: 1): Rate Exceeded.
Additional error details:
Type: User
Reason: ReservedFunctionConcurrentInvocationLimitExceeded
```

| | Concorrência reservada | [Concorrência provisionada](/conceitos/cold-start-da-lambda) |
| --- | --- | --- |
| Para quê | Garantir lugar e pôr teto | Deixar cópias já aquecidas |
| Custa | Nada | Por hora, usada ou não |
| Com 0 | A função para | Não se aplica |

O que acontece com a chamada barrada depende do [gatilho](/conceitos/gatilhos-da-lambda). Na síncrona, quem chamou recebe o erro **429**. Na assíncrona, a Lambda guarda e tenta por até 6 horas. Na fila, a mensagem volta.

## O estrago comum: o banco

Cada cópia da função abre a própria conexão. Mil cópias são mil conexões, e um PostgreSQL pequeno aceita umas cem. O erro aparece no banco, como `too many connections`, e derruba também o site. Três saídas: teto na função, [RDS Proxy](/conceitos/rds-proxy) no meio, ou DynamoDB, que não tem conexão para esgotar.

> [!nao] Memória não é disco
>
> O `/tmp` tem 512 MB por padrão e vai a 10 GB, cobrado à parte acima do padrão. Ele sobrevive entre chamadas da mesma cópia. Arquivo esquecido ali vira `No space left on device`, dias depois.

> [!atencao] Ajuste com medida
>
> Cada linha `REPORT` dos registros traz `Memory Size` e `Max Memory Used`. Função com 3.008 MB que usa 90 está cara ou está rápida: só a duração com menos memória responde.
