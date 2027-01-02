> [!definicao]
>
> O **Cognito** cuida de cadastro, senha e confirmação de e-mail. Depois do login, ele entrega um **crachá** assinado (um *token*). O API Gateway confere esse crachá em cada pedido, **antes** de ligar a função.

> [!analogia] A carteirinha do clube
>
> Na secretaria, você mostra o documento uma vez e ganha uma **carteirinha** com foto, validade e carimbos: piscina, quadra. O porteiro não liga para a secretaria a cada visita. Ele olha a foto, a data e o **carimbo daquela porta**. Carteirinha de outro clube, por mais bonita, não entra.

```animacao
carteirinha-do-clube-aws
```

## Três conferências

**Um pedido para pular a semana**

```fluxo
Porta: o crachá é nosso? | assinatura, emissor, aplicativo e validade
Porta: ele tem o carimbo? | escopo clube/mudar
Função: pode mexer nisto? | a entrega é da pessoa, ou ela é da equipe
```

As duas primeiras são configuração. A terceira é código, e ninguém faz por você.

## O cadastro

```hcl login.tf
# o que um crachá pode pedir: ver ou mudar
resource "aws_cognito_resource_server" "clube" {
  identifier   = "clube"
  name         = "Clube da cesta"
  user_pool_id = aws_cognito_user_pool.clientes.id
  scope {
    scope_name        = "ver"
    scope_description = "ver a assinatura"
  }
  scope {
    scope_name        = "mudar"
    scope_description = "assinar, pular e cancelar"
  }
}

resource "aws_cognito_user_pool_client" "site" {
  name                                 = "site"
  user_pool_id                         = aws_cognito_user_pool.clientes.id
  generate_secret                      = false
  allowed_oauth_flows_user_pool_client = true
  allowed_oauth_flows                  = ["code"]
  allowed_oauth_scopes                 = ["openid", "email", "clube/ver", "clube/mudar"]
  supported_identity_providers         = ["COGNITO"]
  callback_urls                        = ["${var.site}/entrou"]
  logout_urls                          = [var.site]
  prevent_user_existence_errors        = "ENABLED"
  enable_token_revocation              = true
  access_token_validity                = 15
  refresh_token_validity               = 30
  token_validity_units {
    access_token  = "minutes"
    refresh_token = "days"
  }
  depends_on = [aws_cognito_resource_server.clube]
}
```

- `generate_secret = false`: o site roda no navegador, e nada que mora no navegador é segredo.
- `clube/ver` e `clube/mudar` são os **escopos**: o que um aplicativo pode pedir. Um futuro painel na geladeira da cozinha ganha só `clube/ver`.
- O crachá vale 15 minutos. O de renovação, 30 dias. Um crachá copiado por alguém morre logo.

Uma senha longa vale mais que uma curta cheia de símbolos. Por isso a regra aqui pede 12 letras e mais nada.

## O caminho do login

O site é público, então usa o **PKCE**: ele inventa um segredo na hora, manda só o resumo e mostra o original depois. Quem interceptar o código no meio do caminho não tem o original.

```py pkce.py
import base64, hashlib, secrets
original = secrets.token_urlsafe(32)
resumo = base64.urlsafe_b64encode(hashlib.sha256(original.encode()).digest()).rstrip(b"=").decode()
print("fica no navegador:", original)
print("vai na primeira ida:", resumo)
```

O resultado:

```text saída (muda a cada login)
fica no navegador: 3bHbZ2A3iDFqL69SZ9orjTSOEr245EvVSgmRSb8K6Rc
vai na primeira ida: U4HY5qJSRhyw-f4ZoyMo2OCnpwhQrmqVr2Z4e99KRSo
```

**As idas e vindas**

```fluxo
Site para o Cognito | quero ver e mudar; aqui está o resumo
Pessoa na tela do Cognito | e-mail e senha, longe do site
Cognito para o site | um código que vale poucos minutos e um uso
Site para o Cognito | o código e o original; recebe os crachás
```

Você não escreve isso à mão. Uma biblioteca de OpenID Connect faz, como no [projeto com React](/conceitos/spa-com-lambda-login-permissoes-e-cors).

## Dentro do crachá

O Rui, que é da equipe, entrou no emulador. O miolo do crachá de acesso dele:

```json recorte do crachá de acesso
{
  "iss": "https://cognito-idp.sa-east-1.amazonaws.com/sa-east-1_EXEMPLO",
  "sub": "462a0cd4-f74b-42be-a3b2-b464328e5e5c",
  "client_id": "5bd91cc14acb451686f70a0deb",
  "token_use": "access",
  "cognito:groups": ["equipe"],
  "iat": 1798878087,
  "exp": 1798881687
}
```

| Campo | A porta confere |
|---|---|
| `iss` | é o **nosso** Cognito? |
| `client_id` | é o aplicativo do site? |
| `exp` | ainda vale? |
| `scope` | traz o escopo da rota? |

No login pela tela do Cognito, aparece também `"scope": "openid email clube/ver clube/mudar"`.

O `sub` é o número da pessoa, e ele **nunca muda**. O e-mail muda quando ela casa ou troca de provedor. Por isso a chave da tabela é o `sub`.

## A porta que confere

```hcl porta.tf
# confere o crachá antes de chamar a função
resource "aws_apigatewayv2_authorizer" "crachas" {
  name             = "cognito"
  api_id           = aws_apigatewayv2_api.clube.id
  authorizer_type  = "JWT"
  identity_sources = ["$request.header.Authorization"]
  jwt_configuration {
    issuer   = "https://cognito-idp.sa-east-1.amazonaws.com/${aws_cognito_user_pool.clientes.id}"
    audience = [aws_cognito_user_pool_client.site.id]
  }
}
```

`audience` é o número do aplicativo. O crachá de acesso do Cognito não traz o campo `aud`, e a porta olha `client_id` no lugar. A chave pública do Cognito fica guardada por até duas horas.

## Quem é da equipe

`GET /montagem/{dia}` mostra quantas cestas preparar. O escopo `clube/ver` todos têm. Então a função olha o **grupo**:

```py api.py
def montagem(ctx):
    if "equipe" not in ctx["grupos"]:
        return 403, {"erro": "só para a equipe"}
    return 200, clube.montar(ctx["dia"])

def ler(evento):
    dados = evento["requestContext"].get("authorizer", {}).get("jwt", {}).get("claims", {})
    dia = evento.get("pathParameters", {}).get("dia")
    if dia:
        datetime.strptime(dia, "%Y-%m-%d")
    grupos = dados.get("cognito:groups", "")  # no crachá é uma lista; no evento pode chegar como "[equipe]"
    return {"cliente": dados.get("sub"), "grupos": grupos if isinstance(grupos, list) else grupos.strip("[]").split(),
            "dia": dia, "corpo": json.loads(evento.get("body") or "{}"), "agora": datetime.now(clube.SP)}
```

O comentário registra uma armadilha: no crachá, os grupos são uma lista, e no evento que chega à função podem aparecer como um texto entre colchetes. Imprima o seu evento uma vez, em teste, e confira.

Esquecer essa linha é o erro mais caro do módulo: a porta está trancada, há login, e **qualquer assinante** vê o painel da equipe.

## Por que deu 401

```ramos
A porta respondeu 401. O que conferir?
Falta a palavra Bearer ou o cabeçalho -> olhe o pedido na aba de rede do navegador
O site mandou o crachá de identidade -> mande o de acesso, que traz os escopos
audience com o número de outro aplicativo -> compare com o client_id do crachá
Funciona e para depois de 15 minutos -> o site não está renovando o crachá
```

Crachá bom sem o escopo da rota dá **403**. O motivo não vai na resposta. Ele fica no log da porta, no campo `recusa`, que este projeto liga de propósito.

## Sair

Apagar o crachá do navegador não o invalida: ele vale até os 15 minutos acabarem. O botão "sair" precisa também revogar o crachá de renovação no Cognito. Para um clube de cestas, 15 minutos é aceitável. Para um banco, a função consultaria uma lista de bloqueados.

O cadastro e o crachá rodaram no emulador. A porta conferindo o crachá é comportamento da AWS, descrito na documentação.

A seguir, [publicar e observar](/conceitos/api-serverless-na-aws-publicar-e-observar).

> [!atencao] Ler o crachá não é conferir o crachá
>
> O miolo do token é só texto embaralhado: qualquer pessoa o abre e escreve outro. Se um dia a função for chamada por um caminho sem o autorizador, como uma URL de função aberta, `claims` será o que o visitante quiser. Ou o caminho tem a porta, ou a função [confere a assinatura](/conceitos/validar-o-token-na-api-no-cognito).
