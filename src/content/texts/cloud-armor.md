> [!definicao]
>
> O **Cloud Armor** é o filtro de tráfego do Google Cloud: um **WAF** com proteção contra **DDoS**. Você escreve uma política, liga ao balanceador, e o Google aplica na borda da rede dele.

> [!analogia] O segurança na porta da festa
>
> Ele tem uma **lista** e a lê de cima para baixo. Barra quem está proibido, segura quem entra e sai **cem vezes por minuto**, e reconhece quem traz algo escondido. A confusão acontece **na calçada**, e não no salão.

```animacao
seguranca-na-calcada
```

## Uma política

```hcl armadura.tf
resource "google_compute_security_policy" "borda" {
  name = "loja-borda-completa"
  type = "CLOUD_ARMOR"

  # 1. injeção de SQL, com as regras prontas da OWASP
  rule {
    action   = "deny(403)"
    priority = 1000
    preview  = true # só observa, por enquanto
    match {
      expr {
        expression = "evaluatePreconfiguredWaf('sqli-v422-stable', {'sensitivity': 1})"
      }
    }
  }

  # 2. a área administrativa, só do escritório
  rule {
    action   = "deny(403)"
    priority = 2000
    match {
      expr {
        expression = "request.path.startsWith('/admin') && !inIpRange(origin.ip, '203.0.113.0/24')"
      }
    }
  }

  # 3. excesso: mais de 300 por minuto, de um mesmo IP
  rule {
    action   = "rate_based_ban"
    priority = 3000
    match {
      versioned_expr = "SRC_IPS_V1"
      config {
        src_ip_ranges = ["*"]
      }
    }
    rate_limit_options {
      conform_action   = "allow"
      exceed_action    = "deny(429)"
      enforce_on_key   = "IP"
      ban_duration_sec = 600
      rate_limit_threshold {
        count        = 300
        interval_sec = 60
      }
    }
  }

  # a última: quem passou por tudo, entra
  rule {
    action   = "allow"
    priority = 2147483647
    match {
      versioned_expr = "SRC_IPS_V1"
      config {
        src_ip_ranges = ["*"]
      }
    }
  }

  adaptive_protection_config {
    layer_7_ddos_defense_config {
      enable = true
    }
  }
}
```

A política entra no campo `security_policy` do serviço de back-end.

> [!atencao] A primeira que combina decide
>
> A regra de limite usa `conform_action = "allow"`: quem está **dentro** do limite é liberado ali mesmo, e as regras de número maior nem são lidas. Se ela viesse primeiro, o WAF nunca olharia ninguém. Por isso os bloqueios vêm **antes** do limite. É um erro comum em políticas de produção.

## Observar antes de bloquear

Com `preview = true`, a regra só **anota** o que faria. Deixe por uma semana e veja quem seria barrado:

```bash
gcloud logging read \
  'resource.type="http_load_balancer" AND jsonPayload.previewSecurityPolicy.outcome="DENY"' \
  --limit=20 --format="table(httpRequest.remoteIp, httpRequest.requestUrl, jsonPayload.previewSecurityPolicy.priority)"
```

Um campo de comentário com a palavra `SELECT` pode parecer ataque. Comece com a sensibilidade **1** e suba aos poucos.

> [!atencao] O IP do NAT da operadora
>
> Milhares de celulares saem para a internet com o **mesmo** IP. Um limite baixo por IP bloqueia um bairro. Para quem está logado, limite por um cabeçalho ou *cookie*, e não pelo endereço.

## O caminho por trás

> [!nao] Porta da frente trancada, janela aberta
>
> Se a VM tem IP público, ou o Cloud Run aceita tudo no endereço `run.app`, o atacante nem passa pelo Cloud Armor. Feche: `ingress` só do balanceador, e firewall que aceita apenas as faixas dele.

## Quanto custa

No plano padrão, paga-se por política, por regra e por milhão de pedidos. A **Enterprise** é uma assinatura, com a proteção adaptativa completa e ajuda do time do Google durante um ataque.

> [!dominio]
>
> A proteção contra ataques de **volume**, que tentam encher o cano, já vale para qualquer balanceador do Google, sem configurar nada. O que sobra para você são os ataques que **parecem gente**: pedidos normais, para a página mais cara do site. Contra esses, o melhor remédio é o limite por cliente e uma página cara que ficou barata, com [cache](/conceitos/cloud-cdn).
