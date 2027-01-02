> [!definicao]
>
> Publicar a cada vírgula é lento e cansa. Uma função [Lambda](/conceitos/aws-lambda) pode rodar **no seu computador**, com o mesmo evento que a AWS mandaria. Esta página vai do jeito mais rápido ao mais parecido com a nuvem, e diz o que cada um **não** prova.

> [!analogia] A passagem de som
>
> Antes do show, a banda não espera a plateia para descobrir que o microfone está mudo. Primeiro cada músico afina **em casa**. Depois há a passagem de som, com a caixa de verdade e o salão vazio. O **público** muda o eco, e isso só o show mostra. Mas ninguém afina o violão na frente de mil pessoas.

```animacao
passagem-de-som-aws
```

## A função

Ela recebe o aviso de uma foto nova no S3 e decide o nome da miniatura:

```py funcao.py
from urllib.parse import unquote_plus

def handler(evento, contexto):
    saida = []
    for registro in evento["Records"]:
        chave = unquote_plus(registro["s3"]["object"]["key"])
        nome = chave.rsplit("/", 1)[-1]
        saida.append(f"miniaturas/{nome}")
    print("gerar:", saida)
    return saida
```

## 1. Chamar direto

A função é uma função. Falta o evento. Não escreva à mão: o [SAM](/conceitos/aws-sam) tem modelos prontos de S3, SQS, SNS, API Gateway, DynamoDB, EventBridge e outros.

```bash
sam local generate-event s3 put \
  --bucket quitanda-fotos --key "originais/manga rosa.jpg" > evento.json
```

```bash
python3 -c "
import json, funcao
print(funcao.handler(json.load(open('evento.json')), None))"
```

```text saída
gerar: ['miniaturas/manga rosa.jpg']
['miniaturas/manga rosa.jpg']
```

O evento não traz o nome como você digitou. Espaço e acento chegam **codificados**: `manga%20rosa.jpg` no modelo do SAM, e `manga+rosa.jpg` no S3 de verdade. O `unquote_plus` desfaz os dois. É o erro clássico de quem testou só com `foto.jpg`. Guarde os eventos gerados em uma pasta `eventos/`, junto do código.

Para ver as opções de um serviço, `sam local generate-event s3 --help`. Na versão que testamos, a 1.176, passar um JSON com aspas em `--body`, no modelo da SQS, quebra o gerador. Gere com um texto qualquer e troque o corpo depois, no arquivo.

## 2. Testes automáticos

O passo de maior retorno, explicado em [estrutura que dá para testar](/conceitos/estrutura-de-uma-funcao-que-da-para-testar-na-lambda). Rodam em milésimos, a cada vez que você salva.

## 3. O contêiner da Lambda

O SAM baixa a imagem oficial do ambiente e roda a função dentro. Exige Docker e um modelo:

```yaml template.yaml
AWSTemplateFormatVersion: "2010-09-09"
Transform: AWS::Serverless-2016-10-31

Resources:
  Miniatura:
    Type: AWS::Serverless::Function
    Properties:
      CodeUri: .
      Handler: funcao.handler
      Runtime: python3.13
      Architectures: [arm64]
      Timeout: 10
      Environment:
        Variables:
          DESTINO: quitanda-miniaturas
```

```bash
sam build
sam local invoke Miniatura -e evento.json --env-vars local.json
sam local start-api --warm-containers EAGER   # se a função responde a uma API
```

O modelo foi validado; os três comandos não foram executados aqui, porque baixam uma imagem grande. O `local.json` troca variáveis de ambiente só no computador. O valor precisa **existir** no modelo: variável que não está no `template.yaml` é ignorada em silêncio.

```text sam validate
template.yaml is a valid SAM Template
```

O que este passo pega e os anteriores não: biblioteca que faltou no pacote, biblioteca compilada para outro sistema, `handler` com o nome errado, tempo limite.

Para parar em uma linha com o depurador, some `-d 5858` e conecte o editor nessa porta.

## 4. Um emulador com os outros serviços

Com o [LocalStack](/conceitos/emular-a-aws-no-computador-com-moto-e-localstack), o arquivo chega em um S3 de mentira, que **chama** a função:

```bash
echo foto > "manga rosa.jpg"
aws s3 cp "manga rosa.jpg" "s3://quitanda-fotos-local/originais/manga rosa.jpg" --quiet
sleep 4
aws logs filter-log-events --log-group-name /aws/lambda/quitanda-miniatura \
  --filter-pattern gerar --query 'events[].message' --output text
```

```text saída
gerar: ['miniaturas/manga rosa.jpg']
```

Ninguém chamou a função: o envio do arquivo disparou.

## 5. Na nuvem, sem publicar inteiro

```bash
sam sync --watch --stack-name quitanda-dev-ana
sam remote invoke Miniatura --stack-name quitanda-dev-ana --event-file evento.json
```

O `sam sync --watch` observa a pasta e troca **só o código** da função na conta de teste, em segundos. O `sam remote invoke` chama a função que está lá e mostra o resultado no seu terminal. É aqui que as permissões, a rede e os limites aparecem. Cada pessoa usa uma pilha com o próprio nome. Os dois são para a sua conta de testes, e nunca para a produção: o `sync` pula conferências do `deploy`.

## O que cada um prova

| | Velocidade | Regra | Pacote | Permissão e rede |
| --- | --- | --- | --- | --- |
| Chamar direto | milésimos | sim | não | não |
| Teste automático | milésimos | sim | não | não |
| `sam local invoke` | segundos | sim | sim | não |
| Emulador | segundos | sim | sim | não |
| `sam sync` | alguns segundos | sim | sim | **sim** |

> [!atencao] Local com credencial de verdade
>
> O `sam local` passa as credenciais do seu terminal para o contêiner. Se a função apaga registros e o seu terminal está logado na produção, ela **apaga na produção**, do seu computador. Use um perfil de teste, e confira a conta com `aws sts get-caller-identity` antes.
