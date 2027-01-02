> [!definicao]
>
> A **URL de função** dá à [Lambda](/conceitos/gatilhos-da-lambda) um endereço HTTPS próprio, sem outro serviço na frente. O **streaming** muda como a resposta sai: em vez de juntar tudo e mandar no fim, a função envia **aos pedaços**, conforme ficam prontos.

> [!analogia] O garçom que traz prato por prato
>
> Em um restaurante, a comida só vem quando **tudo** está pronto: quarenta minutos de mesa vazia. No vizinho, o garçom traz a entrada em cinco, a salada em dez, a carne em trinta. O jantar leva o mesmo tempo. Mas ninguém teve a impressão de ter sido esquecido. E a **porta é direto na cozinha**: sem recepção, sem reserva, e também sem ninguém para conferir quem entra.

```animacao
prato-por-prato-aws
```

## Criar a URL

```py funcao.py
import json

def handler(evento, contexto):
    nome = (evento.get("queryStringParameters") or {}).get("nome", "freguesa")
    return {
        "statusCode": 200,
        "headers": {"content-type": "application/json"},
        "body": json.dumps({"ola": nome, "metodo": evento["requestContext"]["http"]["method"]}),
    }
```

```bash criar.sh
F=quitanda-ola
aws lambda create-function-url-config --function-name $F \
  --auth-type NONE --query AuthType --output text

aws lambda add-permission --function-name $F --statement-id url-publica \
  --principal '*' --action lambda:InvokeFunctionUrl \
  --function-url-auth-type NONE >/dev/null
aws lambda add-permission --function-name $F --statement-id url-publica-2 \
  --principal '*' --action lambda:InvokeFunction \
  --invoked-via-function-url >/dev/null
aws lambda get-policy --function-name $F --query Policy --output text \
  | python3 -c 'import json,sys
for r in json.load(sys.stdin)["Statement"]: print(r["Action"])'
```

```text saída
NONE
lambda:InvokeFunctionUrl
lambda:InvokeFunction
```

As **duas** licenças são exigidas em URLs novas desde outubro de 2025. Com uma só, o navegador recebe `{"Message":"Forbidden"}`. A condição `--invoked-via-function-url` garante que a segunda vale só para quem vem pela URL.

O endereço tem a forma `https://ID.lambda-url.sa-east-1.on.aws/`. Chamando o de um [emulador](/conceitos/emular-a-aws-no-computador-com-moto-e-localstack), que executa a função:

```text curl "https://ID.lambda-url.sa-east-1.on.aws/?nome=Jandira"
{"ola": "Jandira", "metodo": "GET"}
200
```

## Aberta ou fechada

| `AuthType` | Quem entra | Uso |
| --- | --- | --- |
| `NONE` | Qualquer pessoa do mundo | Aviso de outro sistema, com **assinatura conferida no seu código** |
| `AWS_IAM` | Quem assina com credencial da AWS e tem licença | Sistema seu chamando sistema seu |

Não há login de usuário, limite por cliente nem domínio próprio. Uma URL aberta é chamada por robôs em poucos dias, e **você paga as chamadas**. Duas defesas: um [teto de concorrência](/conceitos/memoria-tempo-limite-e-concorrencia-na-lambda), e o [CloudFront](/conceitos/amazon-cloudfront) na frente com a URL em `AWS_IAM`. O CloudFront assina por você (chama-se *origin access control*), traz o domínio, o cache e o [WAF](/conceitos/aws-waf).

## Streaming

Uma resposta de inteligência artificial leva vinte segundos para ficar pronta, e as primeiras palavras saem em meio. Em Node.js:

```js pedacos.mjs
export const handler = awslambda.streamifyResponse(async (evento, saida) => {
  saida = awslambda.HttpResponseStream.from(saida, {
    statusCode: 200,
    headers: { "content-type": "text/plain; charset=utf-8" },
  });
  for (const pedaco of ["Arroz, ", "feijão ", "e couve."]) {
    saida.write(pedaco);
    await new Promise((pronto) => setTimeout(pronto, 400));
  }
  saida.end();
});
```

O `awslambda` existe só dentro da Lambda. Para ver o efeito no computador, trocamos essa peça por uma de mentira que anota a hora de cada pedaço:

```text saída
0.0 s  chegou: Arroz, 
0.4 s  chegou: feijão 
0.8 s  chegou: e couve.
1.2 s  fim. Sem streaming, só agora chegaria: Arroz, feijão e couve.
```

Para a URL usar isso, crie-a com `--invoke-mode RESPONSE_STREAM`. O padrão, `BUFFERED`, junta tudo mesmo que o código mande aos pedaços.

| | Resposta inteira | Streaming |
| --- | --- | --- |
| Tamanho máximo | 6 MB | 200 MB |
| Velocidade | | Sem teto nos primeiros 6 MB, depois 2 MB por segundo |
| Linguagens | Todas | Node.js. Nas outras, com o *Lambda Web Adapter* |
| Com a função em VPC | Sim | Não pela URL |
| Cliente fechou a página | | A função **continua**, e você paga até o fim |

O API Gateway também repassa streaming, em [REST API](/conceitos/rest-api-http-api-e-websocket-api-no-api-gateway) com o modo `STREAM`, e por até 15 minutos.

## URL ou API Gateway

```text Um milhão de chamadas de 100 ms, com 512 MB, pela URL
Lambda, chamadas     1.000.000 chamadas  US$      0,20
Lambda, tempo (ARM)         50.000 GB-s  US$      0,67
------------------------------------------------------
Total do mês                             US$      0,87
```

```text As mesmas, por uma HTTP API
Lambda, chamadas     1.000.000 chamadas  US$      0,20
Lambda, tempo (ARM)         50.000 GB-s  US$      0,67
API Gateway HTTP     1.000.000 chamadas  US$      1,59
------------------------------------------------------
Total do mês                             US$      2,46
```

Preços de São Paulo em 1º de janeiro de 2027. Os centavos da diferença compram login por token, limites e várias rotas.

```ramos
O que eu preciso?
Um endereço para outro sistema avisar -> URL
Resposta longa, aos pedaços -> URL com streaming
Login de usuários e várias rotas -> HTTP API
Chave por cliente e plano de uso -> REST API
Um site inteiro em Express ou FastAPI -> Lambda Web Functions, ou contêiner
```

As **Lambda Web Functions**, recentes, rodam um servidor HTTP comum: uma cópia atende vários pedidos ao mesmo tempo, com 2 vCPUs e 2 GB, e cada resposta tem até 15 minutos. Aceitam Node.js e Python, e cobram o processador só enquanto ele trabalha. Para fila e arquivo novo, continue na função com [gatilho](/conceitos/gatilhos-da-lambda).

> [!nao] A URL nunca muda
>
> Ela acompanha a função até você apagar. Pode apontar para o rascunho ou para um [alias](/conceitos/versoes-aliases-e-publicacao-gradual-na-lambda). Apagou e criou outra, o endereço é novo, e quem usava o antigo fica sem resposta.

> [!atencao] NONE não é "sem configurar ainda"
>
> É uma decisão: aberto ao público. Antes de usar, responda onde a função confere quem está chamando. Se a resposta for "em lugar nenhum", use `AWS_IAM`.
