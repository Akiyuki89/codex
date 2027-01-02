> [!definicao]
>
> O [AWS Lambda](/conceitos/aws-lambda) roda um **pedaço de código** quando alguém chama, e cobra pelo tempo que ele levou. Não há servidor para ligar, atualizar ou esquecer ligado.

> [!analogia] O entregador chamado na hora
>
> A Jandira não contrata um entregador fixo para ficar sentado. Quando sai um pedido, ela **chama um**, ele entrega, recebe por aquela corrida e vai embora. Em dia de festa, chegam trinta ao mesmo tempo. Em dia parado, não vem nenhum, e não se paga nenhum.

```animacao
entregador-na-hora-aws
```

## O código

A função calcula o frete de uma cesta. Ela recebe um `evento` (os dados do pedido) e devolve uma resposta.

```py frete.py
def handler(evento, contexto):
    km = evento["km"]
    frete = 0 if evento["total"] >= 100 else round(4 + 1.2 * km, 2)
    print(f"frete para {km} km: {frete}")
    return {"frete": frete, "gratis": frete == 0}
```

`handler` é o **nome da porta**: a AWS chama essa função a cada pedido.

## O crachá

Uma função também precisa de identidade. Este papel do IAM diz: "o serviço Lambda pode vestir este crachá".

```json confianca.json
{
  "Version": "2012-10-17",
  "Statement": [{
    "Effect": "Allow",
    "Principal": { "Service": "lambda.amazonaws.com" },
    "Action": "sts:AssumeRole"
  }]
}
```

```bash publicar.sh
aws iam create-role --role-name quitanda-frete \
  --assume-role-policy-document file://confianca.json --query Role.Arn --output text
aws iam attach-role-policy --role-name quitanda-frete \
  --policy-arn arn:aws:iam::aws:policy/service-role/AWSLambdaBasicExecutionRole

python3 -m zipfile -c frete.zip frete.py

aws lambda create-function --function-name frete \
  --runtime python3.13 --handler frete.handler --zip-file fileb://frete.zip \
  --role arn:aws:iam::123456789012:role/quitanda-frete \
  --query '[FunctionName,Runtime,MemorySize,Timeout]' --output text
aws lambda wait function-active-v2 --function-name frete
```

```text saída
arn:aws:iam::123456789012:role/quitanda-frete
frete	python3.13	128	3
```

A última linha conta os padrões: **128 MB** de memória e **3 segundos** de prazo. `frete.handler` quer dizer "arquivo `frete.py`, função `handler`".

Na AWS de verdade, um papel recém-criado leva alguns segundos para valer. Se vier `The role defined for the function cannot be assumed by Lambda`, espere dez segundos e repita.

## Chamar

```bash
aws lambda invoke --function-name frete \
  --cli-binary-format raw-in-base64-out \
  --payload '{"km": 7, "total": 64.9}' resposta.json --query StatusCode
cat resposta.json
```

```text saída
200
{"frete": 12.4, "gratis": false}
```

O `200` diz que a função rodou, e a resposta dela foi para o arquivo. (Aqui a função executou de verdade, em um contêiner do [emulador](/conceitos/emular-a-aws-no-computador-com-moto-e-localstack).)

## Ler o que ela escreveu

```bash
aws logs tail /aws/lambda/frete --format short
```

```text saída
START RequestId: 8f3c… Version: $LATEST
frete para 7 km: 12.4
END RequestId: 8f3c…
REPORT RequestId: 8f3c…	Duration: 2.62 ms	Billed Duration: 3 ms	Memory Size: 128 MB	Max Memory Used: 128 MB
```

A linha `REPORT` é a conta: quanto durou, quanto foi cobrado e quanto de memória usou.

## E se der erro?

Falta o `km` neste pedido:

```bash
aws lambda invoke --function-name frete --cli-binary-format raw-in-base64-out \
  --payload '{"total": 10}' erro.json --query '[StatusCode, FunctionError]' --output text
cat erro.json
```

```text saída
200	Unhandled
{"errorMessage": "'km'", "errorType": "KeyError", "stackTrace": ["  File \"/var/task/frete.py\", line 2, in handler\n    km = evento[\"km\"]\n"]}
```

Atenção: o código continua **200**. Ele fala do envelope, e não da carta. Quem chama precisa olhar o `FunctionError`.

## Quanto custa

```text 300 mil fretes por mês, 100 ms cada, 128 MB, sem descontar o gratuito
Lambda, chamadas     300.000 chamadas  US$      0,06
Lambda, tempo (x86)        3.750 GB-s  US$      0,06
----------------------------------------------------
Total do mês                           US$      0,12
```

E tudo isso cabe na [cota gratuita](/conceitos/nivel-gratuito-o-que-esta-incluido-na-aws) mensal.

> [!atencao] Três segundos passam rápido
>
> O prazo padrão é curto. Uma função que chama outro serviço lento morre com `Task timed out after 3.00 seconds`. Aumente o prazo para um pouco mais que o pior caso medido, e nunca para o máximo "por garantia": uma função presa cobra até o fim.
