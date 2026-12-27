> [!definicao]
>
> Um **deployment slot** é uma cópia viva do app ao lado da produção. Você publica nela, testa e faz o **swap**: as duas **trocam de lugar**.

> [!analogia] Palco giratório
>
> Enquanto o público vê a cena 1, a cena 2 é montada **atrás**. Pronta e iluminada, o palco **gira**. Ninguém viu a montagem. E, se a cena 2 estiver errada, é só **girar de volta**.

```animacao
palco-giratorio
```

## Criar e trocar

```hcl slot.tf
resource "azurerm_linux_web_app_slot" "ensaio" {
  name                      = "ensaio"
  app_service_id            = azurerm_linux_web_app.loja.id
  https_only                = true
  virtual_network_subnet_id = azurerm_subnet.integracao.id

  app_settings = {
    NODE_ENV                      = "production"
    WEBSITE_SWAP_WARMUP_PING_PATH = "/saude"
  }

  site_config {
    always_on         = true
    health_check_path = "/saude"

    health_check_eviction_time_in_min = 5

    application_stack {
      node_version = "24-lts"
    }
  }
}
```

```bash
az webapp deploy --resource-group rg-loja-prod --name app-loja-prod --slot ensaio --src-path app.zip --type zip
curl --fail https://app-loja-prod-ensaio.azurewebsites.net/saude
az webapp deployment slot swap --resource-group rg-loja-prod --name app-loja-prod --slot ensaio --target-slot production
```

## O que troca e o que fica

| Vai junto com o código | Fica no lugar |
| --- | --- |
| Configurações comuns | As marcadas como **fixas** (*slot setting*) |
| Versão da linguagem | Domínio e certificado |
| Conteúdo | Regras de escala, identidade e rede |

```hcl fixas.tf
resource "azurerm_linux_web_app" "loja" {
  # ...
  sticky_settings {
    app_setting_names = ["DATABASE_URL"] # cada lado com o seu banco
  }
}
```

> [!atencao] O ensaio com o banco errado
>
> Se `DATABASE_URL` **não** é fixa, ela troca de lado no swap: a produção passa a usar o banco de testes. Revise a lista antes do primeiro swap.

## Uma fatia do público primeiro

```bash
az webapp traffic-routing set --resource-group rg-loja-prod --name app-loja-prod --distribution ensaio=10
```

Dez por cento dos visitantes vão para o ensaio e **continuam** nele. Está bom? Faça o swap.

> [!nao] Mudança de banco que não volta
>
> O swap volta o **código** em segundos. Se a versão nova **apagou uma coluna**, a antiga quebra ao voltar. Primeiro adicione, depois migre, e só apague em uma publicação futura.

> [!sim] O ensaio divide a máquina
>
> O slot roda no **mesmo plano**. Um teste de carga nele deixa a produção lenta.
