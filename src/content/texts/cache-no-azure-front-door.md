> [!definicao]
>
> Com o cache ligado, o **Front Door** guarda cópias das respostas perto dos usuários. O próximo pedido é respondido ali mesmo, sem ir à origem.

> [!analogia] Garrafa térmica na mesa
>
> Você não vai à cozinha a cada gole de café. Mas, se alguém faz café novo, a garrafa **não sabe**: ou ela tem hora para ser trocada, ou alguém avisa.

```animacao
garrafa-termica
```

## Ligar na rota

```hcl cache.tf
resource "azurerm_cdn_frontdoor_route" "estaticos" {
  name                          = "estaticos"
  cdn_frontdoor_endpoint_id     = azurerm_cdn_frontdoor_endpoint.loja.id
  cdn_frontdoor_origin_group_id = azurerm_cdn_frontdoor_origin_group.web.id
  cdn_frontdoor_origin_ids      = [azurerm_cdn_frontdoor_origin.brasil.id]
  patterns_to_match             = ["/assets/*"]
  supported_protocols           = ["Http", "Https"]
  forwarding_protocol           = "HttpsOnly"
  https_redirect_enabled        = true

  cache {
    query_string_caching_behavior = "IgnoreQueryString"
    compression_enabled           = true
    content_types_to_compress     = ["text/css", "application/javascript", "image/svg+xml", "application/json"]
  }
}
```

A rota geral (`/*`) fica **sem** cache.

## Quem decide o prazo

| A origem respondeu | O Front Door |
| --- | --- |
| `Cache-Control: public, max-age=31536000, immutable` | Guarda por até um ano |
| `Cache-Control: no-store` ou `private` | **Não** guarda |
| Nada | Guarda por um tempo escolhido por **ele**, de 1 a 3 dias |

> [!atencao] O silêncio não é "não guarde"
>
> Sem `Cache-Control`, a resposta **pode ficar guardada por dias**. Declare sempre. Nas rotas de API, mande `no-store`.

## Conferir

```bash
curl -sI https://loja.example/assets/app.3f9a1c.js | grep -i -E 'x-cache|cache-control|age'
```

`x-cache: TCP_HIT` quer dizer que veio da borda. `TCP_MISS`, que foi à origem.

## Mandar esquecer

```bash
az extension add --name cdn
az afd endpoint purge --resource-group rg-loja-prod --profile-name afd-loja \
  --endpoint-name loja --content-paths "/assets/*"
```

A limpeza leva alguns minutos para chegar ao mundo todo. Melhor é não precisar dela: com o **hash no nome** (`app.3f9a1c.js`), uma versão nova é um **arquivo novo**, e o antigo pode ficar guardado para sempre.

> [!nao] O carrinho do vizinho
>
> Guardar `/minha-conta` por engano faz o próximo visitante ver os dados do anterior. É um dos vazamentos mais graves de um CDN. Cache só em caminhos **escolhidos**, e nunca em respostas que dependem de quem está logado.
