> [!definicao]
>
> O **autorizador** é o porteiro do [API Gateway](/conceitos/rest-api-http-api-e-websocket-api-no-api-gateway). Antes de encaminhar o pedido, ele confere a credencial. Se ela não serve, a resposta sai dali mesmo, e a sua função nem acorda. Assim a conferência fica em **um** lugar, e não repetida em trinta funções.

> [!analogia] O porteiro com a lista
>
> Na entrada do prédio, o porteiro tem dois jeitos de trabalhar. Com **crachá oficial**, ele confere o selo e a validade, e não precisa ligar para ninguém. Sem crachá, ele **interfona**: "posso deixar subir?". Depois de interfonar, ele lembra da resposta por cinco minutos. É rápido, e perigoso: quem foi proibido agora ainda sobe nos próximos minutos.

```animacao
porteiro-com-lista-aws
```

## As opções

| | Como decide | Quando |
| --- | --- | --- |
| **JWT** | Confere a assinatura e a validade do [token](/conceitos/jwt-usos-e-cuidados) | Login de pessoas, com [Cognito](/conceitos/user-pools-cadastro-e-login-no-cognito) ou outro provedor OIDC |
| **IAM** | Confere a assinatura da AWS no pedido | Um sistema seu chamando outro |
| **Lambda** | Roda o seu código | Token que não é JWT, regra que depende de banco |
| Chave de API | Não decide. Só [identifica e conta](/conceitos/limites-chaves-e-planos-de-uso-no-api-gateway) | Nunca como único controle |

## JWT, sem código

Na HTTP API, são dois blocos:

```hcl main.tf
terraform {
  required_providers {
    aws = { source = "hashicorp/aws" }
  }
}

provider "aws" {
  region = "sa-east-1"
}

variable "user_pool_id" { type = string }
variable "app_client_id" { type = string }
variable "funcao_arn" { type = string }

resource "aws_apigatewayv2_api" "loja" {
  name          = "quitanda"
  protocol_type = "HTTP"
}

resource "aws_apigatewayv2_authorizer" "clientes" {
  api_id           = aws_apigatewayv2_api.loja.id
  name             = "clientes"
  authorizer_type  = "JWT"
  identity_sources = ["$request.header.Authorization"]

  jwt_configuration {
    issuer   = "https://cognito-idp.sa-east-1.amazonaws.com/${var.user_pool_id}"
    audience = [var.app_client_id]
  }
}

resource "aws_apigatewayv2_integration" "pedidos" {
  api_id                 = aws_apigatewayv2_api.loja.id
  integration_type       = "AWS_PROXY"
  integration_uri        = var.funcao_arn
  payload_format_version = "2.0"
}

resource "aws_apigatewayv2_route" "criar_pedido" {
  api_id               = aws_apigatewayv2_api.loja.id
  route_key            = "POST /pedidos"
  target               = "integrations/${aws_apigatewayv2_integration.pedidos.id}"
  authorization_type   = "JWT"
  authorizer_id        = aws_apigatewayv2_authorizer.clientes.id
  authorization_scopes = ["pedidos/criar"]
}

resource "aws_apigatewayv2_stage" "padrao" {
  api_id      = aws_apigatewayv2_api.loja.id
  name        = "$default"
  auto_deploy = true
}
```

```text terraform validate
Success! The configuration is valid.
```

O que ele confere, nesta ordem:

**Antes de a função acordar**

```fluxo
Quem emitiu | o campo iss é o provedor cadastrado?
Assinatura | confere com a chave pública dele?
Para quem | aud, ou client_id no caso do Cognito, está na lista?
Validade | exp, nbf e iat, comparados com a hora atual
Escopo | o token tem pedidos/criar?
```

Falhou em qualquer um dos quatro primeiros, **401**. Falhou no escopo, **403**.

Uma rota criada sem `authorization_type` nasce **aberta**. O autorizador existe na API e não vale nada para ela. Confira todas:

```bash
aws apigatewayv2 get-routes --api-id ID \
  --query "Items[?AuthorizationType=='NONE'].RouteKey"
```

A função recebe os dados do token já conferidos, em `event.requestContext.authorizer.jwt.claims`. Use o `sub` **de lá** para saber quem é. Nunca o `cliente_id` que veio no corpo: esse, qualquer um escreve.

## Lambda autorizadora

Os parceiros da quitanda usam uma senha própria, guardada em uma tabela. Aqui o porteiro é código seu:

```py porteiro.py
PARCEIROS = {"chave-do-mercado": "mercado", "chave-do-suspenso": "suspenso"}

def handler(evento, contexto):
    quem = PARCEIROS.get(evento.get("authorizationToken"))
    if quem is None:
        raise Exception("Unauthorized")                 # esta palavra exata vira 401

    efeito = "Deny" if quem == "suspenso" else "Allow"
    return {
        "principalId": quem,
        "policyDocument": {
            "Version": "2012-10-17",
            "Statement": [{
                "Action": "execute-api:Invoke",
                "Effect": efeito,
                "Resource": evento["methodArn"],
            }],
        },
        "context": {"parceiro": quem},                  # chega à função de pedidos
    }
```

```text a função, chamada com três chaves
chave-do-mercado   Allow               o pedido segue
chave-do-suspenso  Deny                o cliente vê 403
inventada          erro: Unauthorized  o cliente vê 401
```

A função rodou em um [emulador](/conceitos/emular-a-aws-no-computador-com-moto-e-localstack). A última coluna descreve o que o API Gateway faz com cada resposta, segundo a documentação. Qualquer **outro** erro na autorizadora, como banco fora do ar, vira **500** para o cliente.

Na HTTP API, há uma resposta mais curta: `{"isAuthorized": true, "context": {…}}`.

## O cache que troca permissões

O resultado da autorizadora fica guardado por um tempo, 300 segundos por padrão na REST API. A chave do cache é o token. Sem cuidado, acontece isto:

**Um bug de verdade**

```fluxo
Ana pede GET /pedidos | a política devolvida libera SÓ esse caminho
Fica guardada por 5 minutos | para o token da Ana
Ana pede POST /pedidos | usa a política guardada
403 | e daqui a cinco minutos funciona, às vezes
```

O sintoma é "de vez em quando dá 403". Há duas saídas: devolver uma política que cubra **todos** os caminhos daquela pessoa, ou zerar o cache. Zerar custa uma execução a mais por pedido:

```text 5 milhões de pedidos, autorizadora de 128 MB e 30 ms, sem cache
Lambda, chamadas     5.000.000 chamadas  US$      1,00
Lambda, tempo (ARM)         18.750 GB-s  US$      0,25
------------------------------------------------------
Total do mês                             US$      1,25
```

O preço é pequeno. O que pesa é a demora a mais em cada pedido.

O cache tem outro efeito: tirar o acesso de alguém leva até cinco minutos para valer.

## Autorizar não termina aqui

O porteiro sabe se a Ana pode **entrar**. Ele não sabe se o pedido 812 **é dela**. Essa conferência é da sua função, e a falta dela está entre as falhas mais comuns em APIs. Na consulta, procure por `pedido = 812 E dono = sub do token`, e responda 404 se não achar.

> [!nao] Chave pública tem prazo de busca
>
> O API Gateway busca as chaves do provedor e tem 1,5 segundo para isso. Se o provedor é seu e está lento, o login de todos falha com 401, e a API parece ser a culpada.

> [!atencao] Não escreva JWT à mão
>
> Uma Lambda que confere JWT "no braço" costuma esquecer algo: o emissor, a validade ou o algoritmo. Use o autorizador pronto. Se precisar mesmo de código, use a biblioteca [aws-jwt-verify](/conceitos/validar-o-token-na-api-no-cognito).
