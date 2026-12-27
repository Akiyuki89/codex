> [!definicao]
>
> O **API Gateway** é um porteiro gerenciado para APIs que rodam no Cloud Run, em funções ou em outros endereços. Ele lê uma descrição **OpenAPI** e cuida de autenticação, limites e registro.

> [!analogia] A catraca da academia
>
> Ela não ensina ninguém a treinar. Só confere a **carteirinha**, conta quantas vezes você veio e barra quem passou do plano. O professor, lá dentro, só vê quem já entrou.

```animacao
catraca-da-academia
```

## A descrição

O formato é o **OpenAPI**, com campos do Google que começam com `x-google`. As versões 2.0 e 3.x são aceitas, e os campos mudam um pouco entre elas. Este exemplo usa a 2.0:

```yaml api.yaml
swagger: "2.0"
info:
  title: loja
  version: "1.0"
schemes: [https]
produces: [application/json]

securityDefinitions:
  # tokens feitos pelo Firebase ou pelo Identity Platform
  clientes:
    type: oauth2
    flow: implicit
    authorizationUrl: ""
    x-google-issuer: https://securetoken.google.com/loja-prod
    x-google-jwks_uri: https://www.googleapis.com/service_accounts/v1/metadata/x509/securetoken@system.gserviceaccount.com
    x-google-audiences: loja-prod
  # programas de parceiros
  chave:
    type: apiKey
    name: x-api-key
    in: header

paths:
  /pedidos:
    get:
      operationId: listarPedidos
      security: [{ clientes: [] }]
      x-google-backend:
        address: https://api-123456789012.southamerica-east1.run.app
        path_translation: APPEND_PATH_TO_ADDRESS
      responses:
        "200": { description: Lista de pedidos }
  /catalogo:
    get:
      operationId: listarCatalogo
      security: [{ chave: [] }]
      x-google-backend:
        address: https://api-123456789012.southamerica-east1.run.app
        path_translation: APPEND_PATH_TO_ADDRESS
      responses:
        "200": { description: Produtos }
```

## A infraestrutura

```hcl gateway.tf
resource "google_api_gateway_api" "loja" {
  provider = google-beta
  api_id   = "loja"
}

resource "google_api_gateway_api_config" "v1" {
  provider             = google-beta
  api                  = google_api_gateway_api.loja.api_id
  api_config_id_prefix = "loja-v1-"

  openapi_documents {
    document {
      path     = "api.yaml"
      contents = filebase64("${path.module}/api.yaml")
    }
  }

  # com esta conta, o gateway chama o serviço privado
  gateway_config {
    backend_config {
      google_service_account = google_service_account.gateway.email
    }
  }

  lifecycle {
    create_before_destroy = true
  }
}

resource "google_api_gateway_gateway" "loja" {
  provider   = google-beta
  gateway_id = "loja"
  api_config = google_api_gateway_api_config.v1.id
  region     = "us-east1"
}

resource "google_service_account" "gateway" {
  account_id = "loja-gateway"
}
```

> [!atencao] Confira a região
>
> O API Gateway não existe em todas. Se a sua ficar de fora, o pedido viaja até a mais próxima e volta. Para uma API brasileira, isso pode custar mais de 100 ms por chamada, e um balanceador com o Cloud Run direto passa a ser melhor.

> [!atencao] O seu serviço precisa continuar fechado
>
> Se a API no Cloud Run aceita `allUsers`, qualquer um pula a catraca. Dê `roles/run.invoker` **só** à conta do gateway.

## Chave de API não é senha

| | Chave de API | Token (JWT) |
| --- | --- | --- |
| Diz | **Qual programa** chama | **Quem** é a pessoa |
| Vence | Não | Sim, em minutos ou horas |
| Serve para | Contar uso, aplicar limite | Decidir o que a pessoa pode ver |

> [!nao] Proteger dados de cliente só com chave
>
> A chave está no código do site ou do aplicativo, e qualquer pessoa a extrai em um minuto. Restrinja a chave por API e por origem, e exija token para dado pessoal.

> [!dominio]
>
> Quando o gateway repassa o pedido, ele troca o cabeçalho `Authorization` pelo **token dele** e manda os dados do usuário em `X-Apigateway-Api-Userinfo`. A biblioteca que lê o JWT no seu serviço vai encontrar o token do gateway e reclamar. Leia o outro cabeçalho, que vem em Base64.
