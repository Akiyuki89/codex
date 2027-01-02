> [!definicao]
>
> O **API Gateway** recebe os pedidos da internet e os encaminha para quem resolve: uma [Lambda](/conceitos/gatilhos-da-lambda), um contêiner ou outro serviço da AWS. No caminho, confere quem está chamando, limita abusos e registra tudo. Você não liga servidor nenhum. Paga por pedido.

> [!analogia] Balcão, guichê e telefone
>
> Uma repartição atende de três jeitos. O **balcão completo** confere documento, preenche ficha, tira cópia e carimba. O **guichê rápido** olha o crachá e entrega. Custa menos e anda mais depressa. E há o **telefone aberto**: a linha fica ligada, e os dois lados falam quando quiserem. Quem só precisa pegar um papel não deve ir ao balcão completo.

```animacao
balcao-guiche-e-telefone-aws
```

## Os três

| | HTTP API | REST API | WebSocket API |
| --- | --- | --- | --- |
| Conversa | Pedido e resposta | Pedido e resposta | Aberta, dos dois lados |
| Login por token (JWT) | Sim | Sim | Com função própria, na conexão |
| Chaves e [planos de uso](/conceitos/limites-chaves-e-planos-de-uso-no-api-gateway) | Não | Sim | Sim |
| [Validação, transformação do corpo e cache](/conceitos/validar-transformar-e-guardar-em-cache-no-api-gateway) | Não | Sim | Transformação |
| [WAF](/conceitos/aws-waf) direto | Não | Sim | Não |
| API fechada, só de dentro da VPC | Não | Sim | Não |
| Resposta aos pedaços (*streaming*) | Não | Sim | |
| Tempo máximo da resposta | 30 s | 29 s, aumentável a pedido nas regionais | 29 s por mensagem |
| Tamanho do pedido | 10 MB | 10 MB | 128 KB por mensagem |

Tabelas antigas dizem que a REST API não confere JWT sozinha. Isso mudou.

```ramos
Qual escolher?
API com login por token e funções atrás -> HTTP API
Vender acesso a parceiros, com chave e cota -> REST API
Precisa do WAF, de cache ou de API privada -> REST API
Chat, painel ao vivo, aviso na tela -> WebSocket API
Só um endereço para uma função -> URL de função
```

## Uma API no ar

A função devolve um objeto com **código, cabeçalhos e corpo em texto**:

```py funcao.py
import json

def handler(evento, contexto):
    fruta = evento["pathParameters"]["fruta"]
    if fruta == "jaca":
        return {"preco": 12}                     # esqueceu o formato
    precos = {"manga": 4.5, "uva": 9.9}
    if fruta not in precos:
        return {"statusCode": 404, "body": json.dumps({"erro": "não temos"}, ensure_ascii=False)}
    return {"statusCode": 200, "body": json.dumps({"fruta": fruta, "preco": precos[fruta]})}
```

```json api.json
{
  "openapi": "3.0.1",
  "info": { "title": "quitanda", "version": "1.0" },
  "paths": {
    "/precos/{fruta}": {
      "get": {
        "parameters": [
          { "name": "fruta", "in": "path", "required": true, "schema": { "type": "string" } }
        ],
        "x-amazon-apigateway-integration": {
          "type": "aws_proxy",
          "httpMethod": "POST",
          "uri": "arn:aws:apigateway:sa-east-1:lambda:path/2015-03-31/functions/arn:aws:lambda:sa-east-1:123456789012:function:quitanda-precos/invocations"
        }
      }
    }
  }
}
```

O arquivo segue o padrão [OpenAPI](/conceitos/api-gateway), com um trecho da AWS dizendo para onde encaminhar. Chamar uma Lambda é sempre `POST`, mesmo que o cliente use `GET`.

```bash criar.sh
ID=$(aws apigateway import-rest-api --body fileb://api.json --query id --output text)

aws lambda add-permission --function-name quitanda-precos --statement-id api \
  --action lambda:InvokeFunction --principal apigateway.amazonaws.com \
  --source-arn "arn:aws:execute-api:sa-east-1:123456789012:$ID/*/GET/precos/*" >/dev/null

aws apigateway create-deployment --rest-api-id $ID --stage-name producao >/dev/null
aws apigateway get-stages --rest-api-id $ID --query 'item[].stageName' --output text
```

```text saída
producao
```

Na REST API, mudança só vale depois do `create-deployment`. Editar, testar e ver a versão antiga responder é tropeço de toda semana. A HTTP API pode publicar sozinha.

Três pedidos a `https://ID.execute-api.sa-east-1.amazonaws.com/producao/precos/…`:

```text respostas, de um emulador que executa a função
GET /precos/manga
{"fruta": "manga", "preco": 4.5}   200
GET /precos/kiwi
{"erro": "não temos"}   404
GET /precos/jaca
{"message": "Internal server error"}   502
```

O terceiro é o erro mais comum da trilha. A função **rodou** e devolveu um objeto sem `statusCode`. O API Gateway não entendeu, e o cliente viu um 502 que não explica nada. O motivo fica nos registros da API: `Malformed Lambda proxy response`. As respostas vêm de um [emulador local](/conceitos/emular-a-aws-no-computador-com-moto-e-localstack).

## Os códigos e quem os criou

| Resposta | Quem falou | Causa provável |
| --- | --- | --- |
| `403 Missing Authentication Token` | API Gateway | Quase nunca é login. O **caminho não existe**, ou falta o estágio |
| `403 Forbidden` | API Gateway | Chave, política ou WAF |
| `429 Too Many Requests` | API Gateway | [Limite](/conceitos/limites-chaves-e-planos-de-uso-no-api-gateway) estourado |
| `500 Internal Server Error` | API Gateway | Faltou a licença para chamar a função |
| `502` | API Gateway | A função quebrou ou respondeu fora do formato |
| `504 Endpoint request timed out` | API Gateway | Passou do tempo. A função **pode estar rodando ainda** |

## WebSocket

No WebSocket, a conexão fica no API Gateway, e não na função. A função acorda em três momentos:

**A vida de uma conexão**

```fluxo
$connect | confere quem é e guarda o número da conexão em uma tabela
mensagem | uma rota por tipo, escolhida por um campo do JSON
Servidor quer avisar | post-to-connection, com o número guardado
410 Gone | a pessoa foi embora. Apague da tabela
$disconnect | limpeza, quando dá tempo de avisar
```

A conexão dura no máximo **2 horas**, ou 10 minutos em silêncio. O aplicativo precisa saber [reconectar](/conceitos/reconexao-do-websocket). Um exemplo inteiro está no [projeto do chat](/conceitos/chat-na-aws-conexoes-websocket-com-api-gateway).

## Quanto custa

Dez milhões de pedidos no mês, só a parte do API Gateway:

```text HTTP API
API Gateway HTTP  10.000.000 chamadas  US$     15,90
----------------------------------------------------
Total do mês                           US$     15,90
```

```text REST API
API Gateway REST  10.000.000 chamadas  US$     42,50
----------------------------------------------------
Total do mês                           US$     42,50
```

```text WebSocket: 500 pessoas ligadas 8 horas por dia útil, 2 milhões de mensagens
API Gateway WebSocket, mensagens  2.000.000 mensagens  US$      3,10
API Gateway WebSocket, conexão      5.280.000 minutos  US$      2,05
--------------------------------------------------------------------
Total do mês                                           US$      5,15
```

Preços de São Paulo em 1º de janeiro de 2027, sem o tráfego de saída. Com volume muito alto e constante, um [balanceador](/conceitos/application-load-balancer-alb) custa uma fração disso.

> [!nao] Não tem servidor, e tem região
>
> A API vive em uma região. O tipo *edge-optimized*, da REST API, só põe o CloudFront na frente. Se você já usa o seu CloudFront, escolha `REGIONAL`, para não passar por dois.

> [!atencao] Não comece pela REST "para garantir"
>
> Ela custa 2,7 vezes mais por pedido. Comece pela HTTP API e troque se precisar de um recurso da tabela. Com a API descrita em OpenAPI, a troca é um trabalho de dias, e não de meses.
