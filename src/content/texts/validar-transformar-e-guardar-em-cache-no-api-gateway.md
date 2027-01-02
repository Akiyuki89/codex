> [!definicao]
>
> A REST API do [API Gateway](/conceitos/rest-api-http-api-e-websocket-api-no-api-gateway) pode trabalhar **sem chamar o seu código**. Ela confere se o pedido veio completo, muda o formato dos dados e devolve uma resposta já guardada. Cada um desses trabalhos é configuração, e não programa.

> [!analogia] A recepcionista e o formulário
>
> O paciente entrega a ficha sem o telefone. Uma recepcionista ruim leva a ficha ao médico, que interrompe a consulta e a devolve. Uma boa **confere na hora** e pede para completar. Se o médico usa outro formulário, ela **copia** os dados para o dele. E quando dez pessoas perguntam o horário, ela **responde de cabeça**, sem bater na porta.

```animacao
recepcionista-e-ficha-aws
```

## Validar

O formato do pedido é descrito em JSON Schema, dentro do OpenAPI:

```json api.json
{
  "openapi": "3.0.1",
  "info": { "title": "quitanda", "version": "1.0" },
  "paths": {
    "/pedidos": {
      "post": {
        "x-amazon-apigateway-request-validator": "tudo",
        "parameters": [
          { "name": "loja", "in": "query", "required": true, "schema": { "type": "string" } }
        ],
        "requestBody": {
          "required": true,
          "content": {
            "application/json": { "schema": { "$ref": "#/components/schemas/Pedido" } }
          }
        },
        "responses": { "200": { "description": "ok" } },
        "x-amazon-apigateway-integration": {
          "type": "mock",
          "requestTemplates": { "application/json": "{\"statusCode\": 200}" },
          "responses": {
            "default": {
              "statusCode": "200",
              "responseTemplates": { "application/json": "{\"recebido\": true}" }
            }
          }
        }
      }
    }
  },
  "components": {
    "schemas": {
      "Pedido": {
        "type": "object",
        "required": ["cliente", "itens"],
        "properties": {
          "cliente": { "type": "string", "maxLength": 80 },
          "itens": { "type": "array", "minItems": 1, "maxItems": 50, "items": { "type": "string" } }
        }
      }
    }
  },
  "x-amazon-apigateway-request-validators": {
    "tudo": { "validateRequestBody": true, "validateRequestParameters": true }
  }
}
```

O destino é do tipo `mock`, que responde sem chamar ninguém. É bom para testar e para montar o front antes da API.

```text quatro pedidos, em um emulador
POST /pedidos?loja=centro
  {"cliente":"Ana","itens":["uva"]}
  -> {"recebido": true}  200
POST /pedidos?loja=centro
  {"cliente":"Ana"}
  -> {"message": "Invalid request body"}  400
POST /pedidos?loja=centro
  {"cliente":"Ana","itens":[]}
  -> {"message": "Invalid request body"}  400
POST /pedidos
  {"cliente":"Ana","itens":["uva"]}
  -> {"message": "Missing required request parameters: [loja]"}  400
```

O corpo recusado volta com `Invalid request body`, **sem dizer qual campo**. Para o aplicativo do cliente, isso é pouco. Dá para acrescentar o detalhe na resposta do gateway do tipo `BAD_REQUEST_BODY`, com a variável `$context.error.validationErrorString`.

A validação só acontece se o `Content-Type` do pedido tiver um modelo. Chegou `text/plain`, o corpo **passa sem conferência**, a menos que se configure a recusa. E ela não conhece o seu negócio: "esta loja existe?" continua sendo trabalho do código. O que ela evita é acordar a função para lixo.

## Transformar

Um aplicativo antigo espera os campos em inglês e com outro nome. O **mapping template** reescreve o JSON. A linguagem se chama VTL:

```text modelo.vtl
#set($p = $input.path('$'))
{
  "customer": "$util.escapeJavaScript($p.cliente)",
  "total_items": $p.itens.size(),
  "items": [#foreach($i in $p.itens)"$util.escapeJavaScript($i)"#if($foreach.hasNext), #end#end],
  "origin": "$input.params('loja')"
}
```

```text {"cliente":"Ana","itens":["uva","manga"]} vira
{
  "customer": "Ana",
  "total_items": 2,
  "items": ["uva", "manga"],
  "origin": "centro"
}
```

Repare no `escapeJavaScript`. Sem ele, um cliente chamado `Ana "a doceira"` quebra o JSON, e um mal-intencionado **injeta campos**. Ao montar o resultado a partir de texto de fora, sempre escape.

## Falar direto com a AWS

Com um modelo, a API grava na fila ou lê uma tabela **sem Lambda** no meio:

**Um aviso de pagamento que não pode se perder**

```fluxo
Banco chama POST /avisos | a API confere o formato
Modelo monta o SendMessage | com um papel do IAM que só grava nesta fila
SQS guarda | e a API responde 200
Lambda lê a fila | no ritmo dela, com novas tentativas
```

Se a função estiver quebrada, o aviso já está salvo na [fila](/conceitos/filas-standard-e-fifo-no-sqs). Some da conta uma execução por pedido e some da lista uma partida a frio. O preço é ter lógica em VTL, que é difícil de testar e de ler. Três linhas, ótimo. Trinta linhas, use uma função.

## Guardar em cache

```bash
aws apigateway update-stage --rest-api-id ID --stage-name producao \
  --patch-operations \
    op=replace,path=/cacheClusterEnabled,value=true \
    op=replace,path=/cacheClusterSize,value=0.5
```

Ligou no estágio, valem os `GET`. O prazo padrão é **300 segundos**, e o máximo, 3.600. A chave é o caminho. Os parâmetros **só contam se você mandar**:

```py chave.py
guardado = {}

def chave(caminho, parametros, contam):
    return (caminho, tuple((p, parametros.get(p)) for p in contam))

def responde(parametros, contam):
    k = chave("/pedidos", parametros, contam)
    novo = k not in guardado
    guardado.setdefault(k, f"pedidos de {parametros['cliente']}")
    return f"{parametros['cliente']:<6} recebeu: {guardado[k]} ({'da função' if novo else 'do cache'})"

print("sem dizer que 'cliente' conta:")
print(responde({"cliente": "Ana"}, []), responde({"cliente": "Bruno"}, []), sep="\n")
guardado.clear()
print("com 'cliente' na chave:")
print(responde({"cliente": "Ana"}, ["cliente"]), responde({"cliente": "Bruno"}, ["cliente"]), sep="\n")
```

```text Uma imitação da regra da chave
sem dizer que 'cliente' conta:
Ana    recebeu: pedidos de Ana (da função)
Bruno  recebeu: pedidos de Ana (do cache)
com 'cliente' na chave:
Ana    recebeu: pedidos de Ana (da função)
Bruno  recebeu: pedidos de Bruno (da função)
```

O Bruno viu os pedidos da Ana. É assim que cache vaza dado. **Não guarde** resposta que dependa de quem está logado, ou ponha o cabeçalho `Authorization` na chave.

O cache é cobrado por hora ligada. Na lista oficial de São Paulo, em 1º de janeiro de 2027, o menor tamanho (0,5 GB) custa US$ 0,028 por hora: cerca de **US$ 20 por mês**. O de 6,1 GB, US$ 0,245: uns US$ 179.

```ramos
Onde guardar?
Resposta igual para todos -> CloudFront na frente, cobrado por uso
Poucas rotas pesadas, só nesta API -> Cache do estágio
Dado compartilhado entre serviços -> ElastiCache
Resposta por pessoa -> No navegador dela, com Cache-Control private
```

## O erro sem CORS

Quando a própria API recusa (400, 401, 403, 429), a resposta não passa pela sua função e sai **sem os cabeçalhos de CORS**. O navegador esconde o código verdadeiro e mostra "bloqueado por CORS". A cura é pôr o cabeçalho também nas respostas do gateway, `DEFAULT_4XX` e `DEFAULT_5XX`. O assunto inteiro está em [CORS com S3, CloudFront e API Gateway](/conceitos/cors-com-s3-cloudfront-e-api-gateway).

> [!nao] Cliente pode furar o cache
>
> Um pedido com `Cache-Control: max-age=0` renova a resposta guardada. Sem exigir permissão para isso, qualquer pessoa força a sua função a trabalhar a cada pedido. Ligue a opção que exige autorização.

> [!atencao] Publique depois de mexer
>
> Validador, modelo e cache só valem após um novo `create-deployment`. O botão de teste do console usa a versão **não publicada**, e por isso "no teste funciona".
