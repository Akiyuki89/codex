> [!definicao]
>
> Publicar é o começo. Em produção, o app precisa de **endereço próprio**, **mais de uma máquina**, **sonda de saúde** e **login** confiável.

## Domínio e certificado

```hcl dominio.tf
resource "azurerm_app_service_custom_hostname_binding" "loja" {
  hostname            = "www.loja.example"
  app_service_name    = azurerm_linux_web_app.loja.name
  resource_group_name = azurerm_resource_group.loja.name

  lifecycle {
    ignore_changes = [ssl_state, thumbprint] # quem cuida é o recurso abaixo
  }
}

resource "azurerm_app_service_managed_certificate" "loja" {
  custom_hostname_binding_id = azurerm_app_service_custom_hostname_binding.loja.id
}

resource "azurerm_app_service_certificate_binding" "loja" {
  hostname_binding_id = azurerm_app_service_custom_hostname_binding.loja.id
  certificate_id      = azurerm_app_service_managed_certificate.loja.id
  ssl_state           = "SniEnabled"
}
```

Antes, crie no DNS um `CNAME` de `www` para o app e um `TXT` em `asuid.www` com o código de verificação do app. Se há um [Front Door](/conceitos/azure-front-door) na frente, o domínio e o certificado ficam **nele**, e não aqui.

## Escalar

| Modo | Como funciona | Nível |
| --- | --- | --- |
| **Manual** | Você define o número | B1 em diante |
| **Por regra** | O [autoscale](/conceitos/autoscale-no-azure): CPU, fila, agenda | S1 em diante |
| **Automático** | Ele olha o HTTP e decide sozinho | Premium v2, v3 e v4 |

> [!atencao] ARR affinity
>
> Por padrão, o cookie `ARRAffinity` prende cada visitante à mesma máquina. Uma lota e as outras ficam vazias. Se o app não guarda sessão na memória, use `client_affinity_enabled = false`.

## Saúde

- **`always_on`**: sem ele, o app dorme depois de 20 minutos parado, e o próximo visitante espera.
- **Health check**: instância que falha sai da roda. Só funciona de verdade com **duas ou mais**.
- **Auto-heal**: reinicia sozinho se houver, por exemplo, 50 respostas lentas em 5 minutos. É um curativo, e não o conserto.

## Login na frente: Easy Auth

A **autenticação integrada** confere o login **antes** de a requisição chegar ao seu código. O usuário vem pronto no cabeçalho `x-ms-client-principal`.

```hcl login.tf
auth_settings_v2 {
  auth_enabled           = true
  require_authentication = true
  unauthenticated_action = "RedirectToLoginPage"
  default_provider       = "azureactivedirectory"

  active_directory_v2 {
    client_id                  = azuread_application.loja.client_id
    tenant_auth_endpoint       = "https://login.microsoftonline.com/${data.azuread_client_config.atual.tenant_id}/v2.0"
    client_secret_setting_name = "MICROSOFT_PROVIDER_AUTHENTICATION_SECRET"
  }

  login {}
}
```

Ótimo para ferramentas **internas**. Para clientes da loja, com cadastro, veja [External ID](/conceitos/microsoft-entra-external-id).

## A lista

- [ ] Três instâncias, com zonas ligadas
- [ ] Health check em um caminho rápido
- [ ] Publicação por [slot](/conceitos/deployment-slots), nunca direto
- [ ] FTP e senha de publicação desligados
- [ ] Segredos por referência ao [Key Vault](/conceitos/azure-key-vault)
- [ ] [Application Insights](/conceitos/application-insights) ligado
- [ ] Entrada só pelo Front Door
