> [!definicao]
>
> O **Azure API Management** (APIM) é uma camada na frente das suas APIs. Ele autentica, limita, transforma, registra e **documenta**, sem você mexer em cada serviço.

> [!analogia] Recepção do prédio comercial
>
> Cada empresa poderia ter a própria portaria. O prédio tem **uma**: pede documento, dá o crachá, limita visitas e sabe em que andar fica cada um. Se uma empresa muda de andar, o visitante **nem percebe**.

```animacao
recepcao-das-apis
```

## O vocabulário

| Termo | Significa |
| --- | --- |
| **API** | Um conjunto de operações, com endereço próprio |
| **Product** | Um pacote de APIs com regras: *"Parceiros, 1.000 por dia"* |
| **Subscription** | O acesso de alguém a um produto, com a **chave** |
| **Backend** | Quem realmente responde |
| **Policy** | Uma regra aplicada no caminho |

## Níveis (dez. 2026)

| Nível | Por mês | Para |
| --- | --- | --- |
| **Consumption** | Por chamada, 1 milhão grátis | Uso baixo. Sem portal nem cache próprio |
| **Developer** | Cerca de US$ 48 | Testes. **Sem SLA** |
| **Basic v2** | Cerca de US$ 150 | Produção simples |
| **Standard v2** | Cerca de US$ 700 | Backends em rede privada |
| **Premium** e **Premium v2** | Cerca de US$ 2.800 | Dentro da VNet, zonas. Várias regiões só no Premium clássico |

## Criar e publicar uma API

```hcl apim.tf
resource "azurerm_api_management" "loja" {
  name                = "apim-loja"
  resource_group_name = azurerm_resource_group.loja.name
  location            = azurerm_resource_group.loja.location
  publisher_name      = "Loja"
  publisher_email     = "api@loja.example"
  sku_name            = "BasicV2_1"

  identity {
    type = "SystemAssigned"
  }
}

resource "azurerm_api_management_api" "pedidos" {
  name                  = "pedidos"
  api_management_name   = azurerm_api_management.loja.name
  resource_group_name   = azurerm_resource_group.loja.name
  revision              = "1"
  display_name          = "Pedidos"
  path                  = "pedidos"
  protocols             = ["https"]
  service_url           = "https://ca-api.exemplo.brazilsouth.azurecontainerapps.io"
  subscription_required = true

  import {
    content_format = "openapi+json"
    content_value  = file("${path.module}/pedidos.openapi.json")
  }
}
```

Quem chama envia a chave no cabeçalho:

```http
GET /pedidos/123 HTTP/1.1
Host: apim-loja.azure-api.net
Ocp-Apim-Subscription-Key: a-chave-do-parceiro
```

> [!atencao] Chave não é login
>
> A chave diz **qual aplicativo** chama, e não **quem** é a pessoa. Ela vaza em código de site e de celular. Para identificar usuários, exija também um token. Veja como em [políticas](/conceitos/politicas-do-api-management).

## Revisão ou versão?

- **Revision**: uma mudança que **não quebra** ninguém. Você testa em um endereço separado e a torna atual.
- **Version**: uma mudança que **quebra**. A `v1` e a `v2` ficam no ar juntas, até o último cliente migrar.

> [!sim] Preciso dele?
>
> Faz sentido com **parceiros externos**, **várias APIs** ou exigência de cota e portal. Para um front-end e um back-end da mesma equipe, o Front Door e uma boa autenticação bastam.
