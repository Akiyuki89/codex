> [!definicao]
>
> O **AWS WAF** é um filtro para pedidos **HTTP**. Ele fica na frente do site e, a cada pedido, decide: **passa**, **bloqueia**, só **conta** ou pede uma **prova**. Olha o endereço, o país, os cabeçalhos, a URL e o corpo. O pedido barrado não chega ao seu programa.

> [!analogia] O porteiro da festa
>
> O porteiro lê o convite, olha o documento, compara com a lista e percebe quem já tentou entrar **trinta vezes** em cinco minutos. Ele resolve quase toda a bagunça na calçada. Mas convidado verdadeiro que entra e **mexe na gaveta alheia** não é problema de porteiro: é da porta do quarto.

```animacao
porteiro-da-festa-aws
```

## Onde ele se encaixa

**O pedido passa por**

```fluxo
Shield | Segura enchente de rede
AWS WAF | Lê o pedido HTTP
CloudFront, ALB ou API Gateway | Entrega
Seu programa | Confere quem é e o que pode
```

Atende também AppSync, Cognito e outros. Não atende **EC2 direto**, nem NLB. No CloudFront, as regras são criadas em `us-east-1`; nos demais, na região do recurso.

## Uma lista de regras

```hcl waf.tf
resource "aws_wafv2_web_acl" "loja" {
  name  = "loja"
  scope = "REGIONAL"

  default_action {
    allow {}
  }

  rule {
    name     = "admin-so-do-escritorio"
    priority = 1
    action {
      block {}
    }
    statement {
      and_statement {
        statement {
          byte_match_statement {
            search_string         = "/admin"
            positional_constraint = "STARTS_WITH"
            field_to_match {
              uri_path {}
            }
            text_transformation {
              priority = 0
              type     = "LOWERCASE"
            }
          }
        }
        statement {
          not_statement {
            statement {
              ip_set_reference_statement {
                arn = aws_wafv2_ip_set.escritorio.arn
              }
            }
          }
        }
      }
    }
    visibility_config {
      cloudwatch_metrics_enabled = true
      metric_name                = "admin"
      sampled_requests_enabled   = true
    }
  }

  visibility_config {
    cloudwatch_metrics_enabled = true
    metric_name                = "loja"
    sampled_requests_enabled   = true
  }
}

resource "aws_wafv2_ip_set" "escritorio" {
  name               = "escritorio"
  scope              = "REGIONAL"
  ip_address_version = "IPV4"
  addresses          = ["203.0.113.10/32"]
}
```

```text terraform validate
Success! The configuration is valid.
```

A transformação `LOWERCASE` não é enfeite. Sem ela, `/Admin` passaria pela regra, e muitos servidores tratam os dois como iguais.

## A ordem decide

Regras são lidas da menor `priority` para a maior.

| Ação | O que acontece |
| --- | --- |
| `Allow` | Passa **e encerra**: as seguintes nem são lidas |
| `Block` | Responde 403 e encerra |
| `Count` | Anota e **continua** |
| `CAPTCHA`, `Challenge` | Pede a prova; com ela em dia, continua |

O erro clássico é pôr no topo um `Allow` largo, para o parceiro, e com isso desligar tudo para ele. Prefira **rótulos**: uma regra marca, outra decide.

## Começar contando

**Duas semanas sem quebrar nada**

```fluxo
Contar | Todas as regras em Count
Ler | Quem teria sido barrado?
Ajustar | Exceção estreita para o que é legítimo
Bloquear | Uma regra por vez
```

Com os registros ligados, a pergunta é "que regra pegaria **cliente bom**?". Quatro linhas de exemplo, no formato que o WAF grava:

```json registros.jsonl
{"action":"ALLOW","nonTerminatingMatchingRules":[{"ruleId":"SQLi","action":"COUNT"}],"httpRequest":{"clientIp":"198.51.100.7","uri":"/busca","country":"BR"}}
{"action":"ALLOW","nonTerminatingMatchingRules":[{"ruleId":"SQLi","action":"COUNT"}],"httpRequest":{"clientIp":"198.51.100.9","uri":"/busca","country":"BR"}}
{"action":"ALLOW","nonTerminatingMatchingRules":[{"ruleId":"CorpoGrande","action":"COUNT"}],"httpRequest":{"clientIp":"203.0.113.10","uri":"/fotos/enviar","country":"BR"}}
{"action":"ALLOW","nonTerminatingMatchingRules":[],"httpRequest":{"clientIp":"198.51.100.20","uri":"/","country":"BR"}}
```

```py quem_cairia.py
import json
from collections import defaultdict

pares = defaultdict(set)
for linha in open("registros.jsonl"):
    r = json.loads(linha)
    for regra in r["nonTerminatingMatchingRules"]:
        pares[regra["ruleId"], r["httpRequest"]["uri"]].add(r["httpRequest"]["clientIp"])
for (regra, uri), ips in sorted(pares.items(), key=lambda p: -len(p[1])):
    print(f"{regra:<12} {uri:<15} {len(ips)} endereços diferentes")
```

```bash
python3 quem_cairia.py
```

```text saída
SQLi         /busca          2 endereços diferentes
CorpoGrande  /fotos/enviar   1 endereços diferentes
```

Muitos endereços diferentes, no mesmo caminho, é quase sempre a regra errando com gente boa. Um endereço só, em cem caminhos, é outra história.

## Quanto custa: dois modelos

O preço muda em **1º de fevereiro de 2027**:

| | Até 31/01/2027 | De 01/02/2027 em diante |
| --- | --- | --- |
| Por web ACL | US$ 5 por mês | Nada |
| Por regra | US$ 1 por mês | Nada |
| Por **recurso protegido** | Nada | US$ 0,01 por hora, uns US$ 7,30 por mês |
| Por milhão de pedidos | US$ 0,60 | US$ 0,60 |
| Proteções especiais | Cada uma com a sua tabela | US$ 5,00 por milhão, uma vez por pedido |

Uma loja com uma lista de 8 regras em um ALB e 10 milhões de pedidos pagava US$ 19. Passa a pagar US$ 13,30. Quem usa **uma** lista em trinta recursos sai perdendo: reveja quais precisam dela.

## Limites que aparecem

- Cada lista inclui **2.500 WCU**, unidades de esforço. Eram 1.500. Regras complexas gastam mais. O teto técnico é de 5.000.
- O corpo do pedido é lido até certo tamanho: **16 KB** por padrão no CloudFront e no API Gateway, 8 KB no ALB. O que passa disso precisa de uma decisão: bloquear, deixar ou ampliar.
- A mudança leva alguns segundos até valer em todos os lugares.

## O que ele não faz

Ele não sabe se o pedido 812 é da Rute. Não conserta consulta montada com texto do cliente, só dificulta. O [artigo geral](/conceitos/waf-o-que-ele-pega-e-o-que-nao-pega) mostra a divisão. Trate o WAF como **tempo para consertar**, e não como conserto.

> [!nao] Feche a porta dos fundos
>
> Um WAF no CloudFront não adianta se o ALB atende direto quem souber o endereço dele. Use uma [origem privada](/conceitos/origem-privada-cabecalhos-e-planos-do-cloudfront) ou exija um cabeçalho secreto.

> [!atencao] 403 sem dono
>
> Um 403 do WAF é igual ao do seu programa. Configure uma **resposta própria**, com um código para o atendimento. Sem isso, a equipe passa a tarde procurando no lugar errado.
