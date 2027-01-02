> [!definicao]
>
> O **CloudFront** é a única porta pública do sistema. Ele atende de perto, guarda cópias do que não muda e repassa o resto ao balanceador por dentro da rede da AWS.

> [!analogia] O porteiro com folhetos
>
> O porteiro tem um **folheto impresso** com o horário e a foto da loja, igual para todos: entrega na hora. Se alguém pergunta "quanto é a **minha** conta?", ele não inventa nem responde com a conta do cliente anterior. Passa pela portinhola.

```animacao
porteiro-com-folhetos-aws
```

## Três regras de cache

| Caminho | Guarda? | Motivo |
|---|---|---|
| `/_next/static/*` | sim, por muito tempo | o nome do arquivo muda quando o conteúdo muda |
| `/api/*` | **nunca** | resposta de uma pessoa não pode ir para outra |
| o resto (páginas) | não | tem estoque e sessão |

```hcl cdn.tf, as regras
# arquivos com a versão no nome: guardar por um ano
ordered_cache_behavior {
  path_pattern               = "/_next/static/*"
  target_origin_id           = "alb"
  viewer_protocol_policy     = "redirect-to-https"
  allowed_methods            = ["GET", "HEAD"]
  cached_methods             = ["GET", "HEAD"]
  compress                   = true
  cache_policy_id            = local.cache_otimizado
  response_headers_policy_id = local.cabecalhos_seguro
}

# páginas: passam pelo front, com a sessão da pessoa
default_cache_behavior {
  target_origin_id           = "alb"
  viewer_protocol_policy     = "redirect-to-https"
  allowed_methods            = ["GET", "HEAD", "OPTIONS", "PUT", "POST", "PATCH", "DELETE"]
  cached_methods             = ["GET", "HEAD"]
  compress                   = true
  cache_policy_id            = local.sem_cache
  origin_request_policy_id   = local.manda_tudo
  response_headers_policy_id = local.cabecalhos_seguro
}
```

Os números compridos são **políticas prontas** da AWS, e o arquivo dá nome a elas:

```hcl cdn.tf, os nomes
# regras prontas da AWS
locals {
  cache_otimizado   = "658327ea-f89d-4fab-a63d-7e88639e58f6" # CachingOptimized
  sem_cache         = "4135ea2d-6df8-44a3-9df3-4b5a84be39ad" # CachingDisabled
  manda_tudo        = "216adef6-5c7f-47e4-b989-5492eafa07d3" # AllViewer
  cabecalhos_seguro = "67f7725c-6f97-4210-82d7-5512b31e9d03" # SecurityHeadersPolicy
}
```

`AllViewer` manda à origem os cookies, cabeçalhos e parâmetros da pessoa. Sem ela, o login some no meio do caminho: o CloudFront só repassa o que você mandar repassar.

## A porta particular

```hcl cdn.tf, a origem
# a porta particular entre o CloudFront e o balanceador interno
resource "aws_cloudfront_vpc_origin" "alb" {
  vpc_origin_endpoint_config {
    name                   = "quitanda-alb"
    arn                    = aws_lb.loja.arn
    http_port              = 80
    https_port             = 443
    origin_protocol_policy = "http-only"
    origin_ssl_protocols {
      items    = ["TLSv1.2"]
      quantity = 1
    }
  }
}

origin {
  origin_id   = "alb"
  domain_name = aws_lb.loja.dns_name
  vpc_origin_config {
    vpc_origin_id            = aws_cloudfront_vpc_origin.alb.id
    origin_read_timeout      = 30
    origin_keepalive_timeout = 50
  }
}
```

Antes da **VPC origin**, o balanceador precisava ser público, e a proteção era um cabeçalho secreto. Agora ele fica em sub-rede particular e só o CloudFront chega. Três ganhos: ninguém contorna o [WAF](/conceitos/aws-waf), somem os endereços IPv4 pagos e diminui o que dá para atacar.

Falta abrir a porta do balanceador só para ele:

```hcl portas.tf, a entrada
# o CloudFront chega ao balanceador por dentro da rede da AWS
data "aws_ec2_managed_prefix_list" "cloudfront" {
  name = "com.amazonaws.global.cloudfront.origin-facing"
}

resource "aws_vpc_security_group_ingress_rule" "cloudfront_alb" {
  security_group_id = aws_security_group.alb.id
  prefix_list_id    = data.aws_ec2_managed_prefix_list.cloudfront.id
  ip_protocol       = "tcp"
  from_port         = 80
  to_port           = 80
  description       = "cloudfront_alb"
}
```

## Da borda ao balanceador em HTTP?

Neste desenho, o trecho final é HTTP, **dentro da rede da AWS**, por uma conexão particular. Muitas empresas aceitam. Se uma norma exigir criptografia em todo o trajeto, use um certificado no balanceador, a porta 443 e `https-only` na origem. Escreva qual das duas você escolheu.

## O domínio

**Ligar o nome ao site**

```fluxo
Certificado na Virgínia | o CloudFront só aceita de lá
Provar que o domínio é seu | um registro de DNS, com renovação automática
Apontar o nome | registro alias no Route 53 para a distribuição
```

Se o DNS não está na AWS, crie um `CNAME` de `www` para o endereço `…cloudfront.net`. Os detalhes estão em [tipos de registro e alias](/conceitos/tipos-de-registro-e-alias-na-aws).

## Páginas que dá para guardar

A página inicial é igual para todo visitante sem login. Guardá-la por 30 segundos já tira quase toda a carga em um pico: com 120 visitas por segundo, são **3.600 visitas** respondidas com uma montagem. Para isso, o front precisa mandar `Cache-Control: public, s-maxage=30`, e a parte pessoal (carrinho, nome) tem de ser buscada depois, pela API. Faça isso quando o número pedir. É a primeira alavanca do projeto [Black Friday](/conceitos/loja-na-aws-aguentar-a-black-friday).

## Quanto isso poupa

Metade do tráfego de uma loja são arquivos estáticos. Servidos da borda, não gastam processador do front. E a saída para a internet muda de dono: do balanceador, a US$ 0,15 por GB, para o CloudFront, que tem franquia e [planos de preço fixo](/conceitos/origem-privada-cabecalhos-e-planos-do-cloudfront).

A seguir, [banco, cache e sessões](/conceitos/web-no-ecs-banco-cache-e-sessoes).

> [!atencao] Guardar uma página com nome
>
> Alguém liga o cache em `/conta` para "ficar rápido". A Bia entra, a página é guardada, e o Rui recebe **os pedidos da Bia**. É vazamento de dados, com aviso à autoridade e tudo. Comece com tudo **desligado** e ligue caminho por caminho, só para o que é igual para todos.
