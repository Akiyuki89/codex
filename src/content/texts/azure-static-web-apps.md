> [!definicao]
>
> O **Azure Static Web Apps** publica sites **estáticos** (React, Vue, Astro, HTML puro) direto do GitHub, com certificado, distribuição global e uma API opcional.

> [!analogia] Folheto impresso
>
> Um restaurante cozinha a cada pedido. Um **folheto** já está pronto: é só entregar. Por isso o site estático é rápido, barato e quase não quebra.

```hcl swa.tf
resource "azurerm_static_web_app" "vitrine" {
  name                = "stapp-vitrine"
  resource_group_name = azurerm_resource_group.loja.name
  location            = "eastus2" # o serviço existe em poucas regiões; o conteúdo é global
  sku_tier            = "Free"
  sku_size            = "Free"
}
```

## Free ou Standard

| | Free | Standard |
| --- | --- | --- |
| Domínios próprios | 2 | 5 |
| Ambientes de prévia | 3 | 10 |
| Tamanho do site | 250 MB | 500 MB |
| Usar **sua** Function App | Não | Sim |
| SLA | Não | Sim |

## As regras ficam em um arquivo

```json staticwebapp.config.json
{
  "navigationFallback": {
    "rewrite": "/index.html",
    "exclude": ["/assets/*"]
  },
  "routes": [
    { "route": "/admin/*", "allowedRoles": ["admin"] },
    { "route": "/api/*", "allowedRoles": ["authenticated"] }
  ],
  "globalHeaders": {
    "X-Content-Type-Options": "nosniff"
  }
}
```

> [!atencao] 404 ao recarregar a página
>
> Em uma SPA, `/produtos/10` não existe como arquivo. Quem resolve é o `navigationFallback`: manda tudo para o `index.html`, e o roteador do navegador assume.

```ramos
O site precisa de quê?
Só arquivos prontos -> Static Web Apps
Página montada no servidor, com Next.js completo -> App Service ou Container Apps
Milhares de arquivos enormes para baixar -> Blob com Front Door
```

> [!sim] Prévia por pull request
>
> O endereço de teste é criado e apagado junto com o PR. É a forma mais barata de mostrar a mudança para quem não programa.
