> [!definicao]
>
> Um **Web Application Firewall** (WAF) lê o **conteúdo** das requisições HTTP e barra as que parecem ataque: injeção de SQL, scripts maliciosos, robôs e excesso de pedidos.

> [!analogia] Segurança na porta da festa
>
> O [NSG](/conceitos/network-security-groups) confere **por qual porta** você entrou. O WAF **revista a bolsa**. Às vezes ele implica com um guarda-chuva (*falso positivo*), e alguém precisa ensinar.

```animacao
revista-na-porta
```

## Onde colocar

| | Front Door | Application Gateway |
| --- | --- | --- |
| Alcance | O mundo todo, na borda | Uma região |
| Regras **da Microsoft** | Só no Premium | Sim, no WAF_v2 |
| Regras **suas** e limite por IP | Standard e Premium | Sim |
| Desafio JavaScript e captcha | Sim, no Premium | Desafio JavaScript |

## Criar

```hcl waf.tf
resource "azurerm_cdn_frontdoor_profile" "premium" {
  name                = "afd-loja-premium"
  resource_group_name = azurerm_resource_group.loja.name
  sku_name            = "Premium_AzureFrontDoor"
}

resource "azurerm_cdn_frontdoor_endpoint" "premium" {
  name                     = "loja-premium"
  cdn_frontdoor_profile_id = azurerm_cdn_frontdoor_profile.premium.id
}

resource "azurerm_cdn_frontdoor_firewall_policy" "loja" {
  name                = "wafloja"
  resource_group_name = azurerm_resource_group.loja.name
  sku_name            = "Premium_AzureFrontDoor"
  mode                = "Detection" # troque para Prevention depois de ajustar

  managed_rule {
    type    = "Microsoft_DefaultRuleSet"
    version = "2.1"
    action  = "Block"
  }

  managed_rule {
    type    = "Microsoft_BotManagerRuleSet"
    version = "1.1"
    action  = "Block"
  }

  # no máximo 100 tentativas de login por minuto, por IP
  custom_rule {
    name                           = "LimiteDeLogin"
    type                           = "RateLimitRule"
    action                         = "Block"
    priority                       = 10
    rate_limit_duration_in_minutes = 1
    rate_limit_threshold           = 100

    match_condition {
      match_variable = "RequestUri"
      operator       = "Contains"
      match_values   = ["/login"]
    }
  }
}

resource "azurerm_cdn_frontdoor_security_policy" "loja" {
  name                     = "waf"
  cdn_frontdoor_profile_id = azurerm_cdn_frontdoor_profile.premium.id

  security_policies {
    firewall {
      cdn_frontdoor_firewall_policy_id = azurerm_cdn_frontdoor_firewall_policy.loja.id

      association {
        patterns_to_match = ["/*"]

        domain {
          cdn_frontdoor_domain_id = azurerm_cdn_frontdoor_endpoint.premium.id
        }
      }
    }
  }
}
```

A **política de segurança** no fim é o que liga o WAF ao site. Sem ela, a regra existe e não protege nada.

## De detectar a bloquear

```fluxo
Duas semanas em Detection
Ler o que teria sido bloqueado
Criar exceções estreitas para os falsos positivos
Mudar para Prevention em um horário calmo
```

```kql bloqueios.kql
AzureDiagnostics
| where Category == "FrontDoorWebApplicationFirewallLog"
| where TimeGenerated > ago(7d)
| summarize total = count(), ips = dcount(clientIP_s) by ruleName_s, action_s, requestUri_s
| order by total desc
```

> [!atencao] Desligar a regra inteira
>
> O campo *"observações"* do pedido dispara a regra de SQL. O conserto é uma **exclusão** para **aquele campo naquela regra**, e não apagar o grupo todo.

> [!nao] "Temos WAF, então o SQL pode ser concatenado"
>
> O WAF conhece os ataques **comuns**. Quem quer mesmo entrar contorna. A proteção de verdade é consulta com parâmetros, saída escapada e permissão conferida. O WAF é a segunda linha.
