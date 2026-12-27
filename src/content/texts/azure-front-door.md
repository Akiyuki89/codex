> [!definicao]
>
> O **Azure Front Door** é a entrada **global** de um site: recebe o usuário no ponto mais próximo, responde do cache quando pode e leva o resto à origem pela rede da Microsoft.

> [!analogia] Franquia da padaria
>
> A padaria fica em São Paulo. Com **franquias em cada cidade**, o cliente de Manaus compra pão **perto de casa**. Só o bolo sob encomenda vai até a matriz, e por uma **estrada da empresa**, sem trânsito.

```animacao
franquia-da-padaria
```

## As peças

| Peça | O que é |
| --- | --- |
| **Endpoint** | O endereço `loja-xxxx.azurefd.net` |
| **Origin group** | As origens que podem atender, com a sonda |
| **Origin** | O App Service, Storage ou balanceador |
| **Route** | *"Este caminho vai para aquele grupo, com ou sem cache"* |

## Criar

```hcl front-door.tf
resource "azurerm_cdn_frontdoor_profile" "loja" {
  name                = "afd-loja"
  resource_group_name = azurerm_resource_group.loja.name
  sku_name            = "Standard_AzureFrontDoor"
}

resource "azurerm_cdn_frontdoor_endpoint" "loja" {
  name                     = "loja"
  cdn_frontdoor_profile_id = azurerm_cdn_frontdoor_profile.loja.id
}

resource "azurerm_cdn_frontdoor_origin_group" "web" {
  name                     = "web"
  cdn_frontdoor_profile_id = azurerm_cdn_frontdoor_profile.loja.id

  health_probe {
    protocol            = "Https"
    path                = "/saude"
    request_type        = "GET"
    interval_in_seconds = 60
  }

  load_balancing {
    sample_size                 = 4
    successful_samples_required = 3
  }
}

resource "azurerm_cdn_frontdoor_origin" "brasil" {
  name                           = "brasil"
  cdn_frontdoor_origin_group_id  = azurerm_cdn_frontdoor_origin_group.web.id
  host_name                      = "app-loja-prod.azurewebsites.net"
  origin_host_header             = "app-loja-prod.azurewebsites.net"
  certificate_name_check_enabled = true
  priority                       = 1
}

resource "azurerm_cdn_frontdoor_route" "tudo" {
  name                          = "tudo"
  cdn_frontdoor_endpoint_id     = azurerm_cdn_frontdoor_endpoint.loja.id
  cdn_frontdoor_origin_group_id = azurerm_cdn_frontdoor_origin_group.web.id
  cdn_frontdoor_origin_ids      = [azurerm_cdn_frontdoor_origin.brasil.id]
  patterns_to_match             = ["/*"]
  supported_protocols           = ["Http", "Https"]
  forwarding_protocol           = "HttpsOnly"
  https_redirect_enabled        = true
}
```

## Standard ou Premium

| | Standard | Premium |
| --- | --- | --- |
| Base por mês (dez. 2026) | US$ 35 | US$ 330 |
| CDN, certificado e regras | Sim | Sim |
| WAF com regras **suas** | Sim | Sim |
| WAF com regras **da Microsoft** e robôs | Não | **Sim** |
| Origem por **Private Link** | Não | **Sim** |

## Fechar a porta dos fundos

Se a origem tem endereço público, qualquer um pode ignorar o Front Door, e o WAF junto. No Standard, use **as duas** travas:

1. Libere só a service tag `AzureFrontDoor.Backend`.
2. Confira o cabeçalho `X-Azure-FDID` com o **ID do seu** perfil.

Só a primeira não basta: ela libera o Front Door de **qualquer cliente** da Microsoft, inclusive o do atacante.

> [!atencao] Demora para espalhar
>
> Uma mudança leva alguns minutos para chegar a todos os pontos do mundo. Não desfaça uma configuração certa porque ela "não funcionou" em 30 segundos.
