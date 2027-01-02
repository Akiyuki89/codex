> [!definicao]
>
> **Regras gerenciadas** são grupos de regras prontos, escritos e atualizados pela AWS: assinaturas de golpes conhecidos, endereços de má fama. O **limite de requisições** (*rate-based rule*) é outra coisa: não olha **o que** foi pedido, e sim **quantas vezes**.

> [!analogia] A lista da associação e a catraca
>
> A associação dos lojistas distribui toda semana a lista de **notas falsas** conhecidas. Ninguém na quitanda precisa virar perito. E na entrada há uma **catraca**: cada um passa uma vez por vez. Ela não sabe quem é honesto, mas quem tenta passar cem vezes seguidas fica travado.

```animacao
lista-e-catraca-aws
```

## Os grupos que valem a pena

| Grupo | Cobre | WCU |
| --- | --- | --- |
| `AWSManagedRulesAmazonIpReputationList` | Endereços ligados a robôs e ataques | 25 |
| `AWSManagedRulesCommonRuleSet` | O básico contra os golpes mais comuns | 700 |
| `AWSManagedRulesKnownBadInputsRuleSet` | Falhas famosas, como a do Log4j | 200 |
| `AWSManagedRulesSQLiRuleSet` | Injeção de SQL | 200 |
| `AWSManagedRulesAnonymousIpList` | VPN, Tor, hospedagem | 50 |

Os quatro primeiros somam 1.125 das 2.500 unidades inclusas na lista. O último exige cuidado: muito cliente bom usa VPN. Use-o para **marcar**, e não para barrar.

Há ainda grupos por tecnologia: PHP, WordPress, Linux, Windows. Ponha só o que você usa. Regra de WordPress em um site sem WordPress gasta unidades à toa.

## Um falso alarme, e o conserto

O `CommonRuleSet` recusa corpo maior que 8 KB. O cliente envia uma foto e leva 403. A tentação é tirar o grupo. O conserto é mudar **uma** regra, para contar:

```hcl regras.tf
resource "aws_wafv2_web_acl" "loja" {
  name  = "loja"
  scope = "REGIONAL"
  default_action {
    allow {}
  }

  rule {
    name     = "comuns"
    priority = 10
    override_action {
      none {}
    }
    statement {
      managed_rule_group_statement {
        vendor_name = "AWS"
        name        = "AWSManagedRulesCommonRuleSet"
        rule_action_override {
          name = "SizeRestrictions_BODY"
          action_to_use {
            count {}
          }
        }
      }
    }
    visibility_config {
      cloudwatch_metrics_enabled = true
      metric_name                = "comuns"
      sampled_requests_enabled   = true
    }
  }

  rule {
    name     = "login-com-calma"
    priority = 20
    action {
      block {}
    }
    statement {
      rate_based_statement {
        limit                 = 20
        evaluation_window_sec = 300
        aggregate_key_type    = "IP"
        scope_down_statement {
          byte_match_statement {
            search_string         = "/entrar"
            positional_constraint = "EXACTLY"
            field_to_match {
              uri_path {}
            }
            text_transformation {
              priority = 0
              type     = "LOWERCASE"
            }
          }
        }
      }
    }
    visibility_config {
      cloudwatch_metrics_enabled = true
      metric_name                = "login"
      sampled_requests_enabled   = true
    }
  }

  visibility_config {
    cloudwatch_metrics_enabled = true
    metric_name                = "loja"
    sampled_requests_enabled   = true
  }
}
```

```text terraform validate
Success! The configuration is valid.
```

Em contagem, a regra ainda põe um **rótulo** no pedido. Uma segunda regra pode então dizer: "corpo grande só é aceito em `/fotos/enviar`".

Para `override_action`, `none` significa "vale o que o grupo decidir", e `count` põe o **grupo inteiro** em contagem. O nome engana quase todo mundo.

## O limite, por dentro

O WAF conta os pedidos de cada endereço nos últimos 1, 2, 5 ou 10 minutos. Passou do limite, a ação vale enquanto a contagem continuar alta. Uma simulação com limite de 20 em 5 minutos:

```py catraca.py
from collections import deque

LIMITE, JANELA = 20, 300

def visitar(nome, instantes):
    vistos, passou, barrado = deque(), 0, 0
    for t in instantes:
        while vistos and vistos[0] <= t - JANELA:
            vistos.popleft()
        vistos.append(t)                       # o barrado também conta
        if len(vistos) > LIMITE: barrado += 1
        else: passou += 1
    print(f"{nome:<34} passaram {passou:>3}, barrados {barrado:>3}")

visitar("Rute errou a senha 4 vezes", [0, 20, 45, 70, 90])
visitar("robô, um por segundo, 10 min", range(0, 600))
visitar("robô paciente, um a cada 20 s", range(0, 3600, 20))
visitar("escritório, 40 pessoas às 9h", [i * 5 for i in range(40)])
```

```bash
python3 catraca.py
```

```text saída
Rute errou a senha 4 vezes         passaram   5, barrados   0
robô, um por segundo, 10 min       passaram  20, barrados 580
robô paciente, um a cada 20 s      passaram 180, barrados   0
escritório, 40 pessoas às 9h       passaram  20, barrados  20
```

Leia as duas últimas. O **robô paciente** passou inteiro, porque ficou abaixo do limite. E metade do **escritório** ficou de fora: quarenta pessoas saem para a internet com **um** endereço só.

Por isso, contar só por IP é fraco. Combine chaves:

```ramos
Por que juntar os pedidos?
Site aberto, tráfego geral -> IP, com limite folgado
API com token -> Cabeçalho Authorization, ou a chave do cliente
Login -> IP, e também por usuário dentro do seu programa
Muitos IPs com o mesmo jeito de robô -> Impressão digital TLS (JA4) ou ASN
```

## Não é uma conta exata

A AWS avisa: a contagem é **aproximada** e leva alguns segundos para agir. Em uma rajada curta, passam mais do que o limite. Serve para proteger o sistema, e não para cobrar cota de cliente. Cota é com o [plano de uso do API Gateway](/conceitos/limites-e-custo-por-cliente-na-aws) ou um contador seu. O menor limite aceito é 10.

## Como escolher o número

1. Ligue em `Count` com um limite baixo por uma semana.
2. Veja, nos registros, o maior consumo de um **cliente bom**.
3. Use de duas a três vezes esse número.
4. No login, comece entre 10 e 30 em 5 minutos.

Com um bloqueio de verdade, responda **429** em vez de 403, por uma resposta personalizada. O aplicativo entende que é para esperar.

## Versões

Grupos gerenciados têm versão. Sem fixar, você recebe a mudança sozinho, para o bem e para o mal. Em sistema crítico, fixe a versão, assine o aviso da AWS por SNS e teste a nova em contagem. Versões antigas têm data para sumir.

> [!nao] Regras da AWS e de parceiros
>
> O Marketplace vende grupos de outras empresas, com preço próprio, cobrado à parte. Esgote os da AWS antes.

> [!atencao] Atrás do CloudFront, o IP engana
>
> Se o WAF está no ALB **atrás** do CloudFront, todo pedido chega com o endereço do CloudFront, e o limite barra todo mundo junto. Ponha o WAF no CloudFront, ou configure o IP encaminhado (`X-Forwarded-For`).
