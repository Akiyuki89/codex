> [!definicao]
>
> Cada **regra** de um listener é um "se isto, então aquilo". As condições olham o pedido; a ação diz o que fazer. Com elas, um balanceador só atende a loja, a API e o painel interno.

> [!analogia] As placas da fila de senhas
>
> Na entrada do cartório, as placas são lidas de cima para baixo. "Prioridade: guichê 1." "Casamento: segundo andar." "Está sem documento? Volte para casa buscar." A última diz: "todo o resto: guichê 5". Se alguém pendurar "todo o resto" no topo, ninguém mais lê as outras.

```animacao
placas-do-cartorio-aws
```

## As condições e as ações

| Condição | Exemplo |
| --- | --- |
| `host-header` | `painel.quitanda.com.br` |
| `path-pattern` | `/api/*` |
| `http-request-method` | `DELETE` |
| `http-header` | `User-Agent` contém `bot` |
| `query-string` | `versao=2` |
| `source-ip` | `203.0.113.0/24` |

Dentro de uma condição, valores são "ou". Entre condições, "e". O total por regra vai até cinco valores, e o caminho diferencia maiúsculas: `/API/` não casa com `/api/*`.

## Criar

```bash
# 10: aviso de manutenção, sem nenhum servidor por trás
aws elbv2 create-rule --listener-arn $OUVINTE --priority 10 \
  --conditions Field=host-header,Values=antigo.quitanda.com.br \
  --actions 'Type=fixed-response,FixedResponseConfig={StatusCode=410,ContentType=text/plain,MessageBody=Mudamos para quitanda.com.br}' > /dev/null

# 20: endereço velho que virou novo
aws elbv2 create-rule --listener-arn $OUVINTE --priority 20 \
  --conditions Field=path-pattern,Values='/produtos/*' \
  --actions '[{"Type":"redirect","RedirectConfig":{"Path":"/cardapio/#{path}","StatusCode":"HTTP_301"}}]' > /dev/null

# 30: 5% dos pedidos da API vão para a versão nova
aws elbv2 create-rule --listener-arn $OUVINTE --priority 30 \
  --conditions Field=path-pattern,Values='/api/*' \
  --actions "Type=forward,ForwardConfig={TargetGroups=[{TargetGroupArn=$TG_A,Weight=95},{TargetGroupArn=$TG_B,Weight=5}]}" > /dev/null

aws elbv2 describe-rules --listener-arn $OUVINTE \
  --query 'Rules[].[Priority,Conditions[0].Values[0],Actions[0].Type]' --output text
```

```text saída
10	antigo.quitanda.com.br	fixed-response
20	/produtos/*	redirect
30	/api/*	forward
default	None	forward
```

A linha `default` é "todo o resto". Ela sempre existe e vem por último. Prioridade repetida responde `PriorityInUse`, então numere de dez em dez, para caber uma no meio. As saídas são de um [emulador](/conceitos/emular-a-aws-no-computador-com-moto-e-localstack).

A regra 20 tem um defeito de propósito: `#{path}` já traz `produtos/maca` inteiro, e o endereço final fica `/cardapio/produtos/maca`. Um redirecionamento não corta pedaços. Para isso existe a reescrita.

## Reescrever, sem o cliente ver

Desde o fim de 2025 a regra pode **transformar** o endereço antes de entregar, com expressão regular. Conferido com `terraform validate`:

```hcl reescrita.tf
resource "aws_lb_listener_rule" "produtos" {
  listener_arn = var.ouvinte
  priority     = 25
  condition {
    path_pattern { values = ["/produtos/*"] }
  }
  transform { # o programa recebe /cardapio/maca; o navegador segue em /produtos/maca
    type = "url-rewrite"
    url_rewrite_config {
      rewrite {
        regex   = "^/produtos/(.*)$"
        replace = "/cardapio/$1"
      }
    }
  }
  action {
    type             = "forward"
    target_group_arn = var.grupo
  }
}
```

```hcl login.tf
resource "aws_lb_listener_rule" "painel" {
  listener_arn = var.ouvinte
  priority     = 5
  condition {
    host_header { values = ["painel.quitanda.com.br"] }
  }
  action { # primeiro, o login
    type = "authenticate-oidc"
    authenticate_oidc {
      issuer                 = "https://accounts.google.com"
      authorization_endpoint = "https://accounts.google.com/o/oauth2/v2/auth"
      token_endpoint         = "https://oauth2.googleapis.com/token"
      user_info_endpoint     = "https://openidconnect.googleapis.com/v1/userinfo"
      client_id              = var.google_id
      client_secret          = var.google_segredo
      session_timeout        = 28800 # oito horas
    }
  }
  action { # só então, o programa
    type             = "forward"
    target_group_arn = var.grupo
  }
}
```

O resultado:

```text saída
Success! The configuration is valid.
```

## Login na porta

O segundo arquivo põe o login do Google na frente do painel, **sem mudar o painel**:

**A primeira visita ao painel**

```fluxo
Navegador pede painel.quitanda.com.br
ALB não vê o cookie de sessão | manda para o Google
A pessoa entra | o Google devolve um código
ALB troca o código pelos dados da pessoa | e grava um cookie cifrado
Pedido segue para o painel | com o cabeçalho x-amzn-oidc-data
```

Três cuidados:

- Só funciona em listener **HTTPS**.
- No Google, qualquer conta entra. Limite aos e-mails da empresa: no seu provedor, ou no programa, conferindo o dado recebido. Com o [Cognito](/conceitos/user-pools-cadastro-e-login-no-cognito) no meio, dá para centralizar isso.
- O programa deve **conferir a assinatura** de `x-amzn-oidc-data`. Quem alcançar o servidor por fora do balanceador pode inventar o cabeçalho.

Para máquinas chamando uma API, existe outra ação, que confere um [JWT](/conceitos/jwt-usos-e-cuidados) no cabeçalho `Authorization` e recusa o inválido antes de gastar o seu servidor.

```ramos
O que usar?
http para https, ou domínio antigo para novo -> redirect, com 301
Mudar só o que o programa recebe -> transform
Página de manutenção -> fixed-response, com até 1.024 caracteres
Versão nova para poucos -> forward com pesos
Ferramenta interna sem login -> authenticate-oidc ou authenticate-cognito
Bloquear ataques -> WAF, e não regras
```

## Limites e preço

Cem regras por balanceador, sem contar as padrão. Não há preço por regra, mas as avaliações entram na [LCU](/conceitos/application-load-balancer-alb), e as dez primeiras são livres.

> [!nao] Peso com memória
>
> Com 95 e 5, a mesma pessoa pode cair na versão nova num clique e na antiga no seguinte. Ligue a afinidade do **grupo** (`TargetGroupStickinessConfig`) para cada uma ficar onde caiu.

> [!atencao] 301 é para sempre
>
> O navegador guarda um redirecionamento 301 e não pergunta de novo. Errou o destino? Quem já visitou continua indo ao lugar errado. Teste com **302** e troque para 301 quando tiver certeza.
