> [!definicao]
>
> **Amazon CloudFront** é a CDN da AWS: uma rede de pontos espalhados pelo mundo que fica **na frente** do seu sistema. Ela responde com uma cópia guardada quando pode, e busca no seu servidor quando precisa.

> [!analogia] As bancas de bairro
>
> A quitanda fica no centro. Quem mora longe leva uma hora. A Jandira abriu bancas nos bairros, com as frutas que mais saem. Pediu banana? Está ali. Pediu uma fruta rara? A banca liga para o centro, e a encomenda vem pela **van da quitanda**, que não pega o trânsito comum. E na próxima vez, a banca já tem uma guardada.

```animacao
bancas-de-bairro-aws
```

## O caminho de um pedido

**Uma foto do cardápio, pedida em Recife**

```fluxo
Celular pede fotos.quitanda.com.br/manga.webp
DNS devolve o ponto mais próximo | Recife, Fortaleza, Rio ou São Paulo
Ponto de presença tem a cópia? | sim: responde em poucos milissegundos
Não tem | pergunta ao cache regional, que é maior
Nem ele tem | vai à origem pela rede da AWS, guarda nos dois e responde
```

O cabeçalho `X-Cache` conta o que houve: `Hit from cloudfront`, `Miss from cloudfront` ou `RefreshHit from cloudfront`.

Mesmo sem guardar nada, há ganho. A conversa de abertura do TLS, que pede várias idas e voltas, acontece com o ponto ali perto, e não com um servidor a três mil quilômetros.

## As peças

```arvore
distribuicao # o conjunto, com o endereço d111….cloudfront.net e o seu domínio
├── origens # de onde vem o conteúdo
│   ├── s3-fotos # bucket
│   └── alb-api # balanceador, ou qualquer servidor HTTP
└── comportamentos # regra por caminho, na ordem
    ├── /api/* # vai ao ALB, sem guardar
    ├── /assets/* # vai ao S3, guarda por um ano
    └── padrao # o resto
```

Um **comportamento** (*behavior*) liga um caminho a uma origem e diz quanto guardar, que métodos aceitar e que funções rodar. São até 75.

## Uma distribuição para a quitanda

```hcl cdn.tf
data "aws_cloudfront_cache_policy" "otimizado" { name = "Managed-CachingOptimized" }
data "aws_cloudfront_cache_policy" "nada" { name = "Managed-CachingDisabled" }
data "aws_cloudfront_origin_request_policy" "tudo" { name = "Managed-AllViewerExceptHostHeader" }

resource "aws_cloudfront_origin_access_control" "site" {
  name                              = "quitanda-site"
  origin_access_control_origin_type = "s3"
  signing_behavior                  = "always"
  signing_protocol                  = "sigv4"
}

resource "aws_cloudfront_distribution" "quitanda" {
  enabled             = true
  default_root_object = "index.html"
  http_version        = "http2and3"
  is_ipv6_enabled     = true

  origin {
    origin_id                = "site"
    domain_name              = aws_s3_bucket.site.bucket_regional_domain_name
    origin_access_control_id = aws_cloudfront_origin_access_control.site.id
  }
  origin {
    origin_id   = "api"
    domain_name = "api-origem.quitanda.com.br"
    custom_origin_config {
      http_port              = 80
      https_port             = 443
      origin_protocol_policy = "https-only"
      origin_ssl_protocols   = ["TLSv1.2"]
    }
  }

  ordered_cache_behavior { # a API nunca é guardada
    path_pattern             = "/api/*"
    target_origin_id         = "api"
    viewer_protocol_policy   = "https-only"
    allowed_methods          = ["GET", "HEAD", "OPTIONS", "PUT", "POST", "PATCH", "DELETE"]
    cached_methods           = ["GET", "HEAD"]
    cache_policy_id          = data.aws_cloudfront_cache_policy.nada.id
    origin_request_policy_id = data.aws_cloudfront_origin_request_policy.tudo.id
  }
  default_cache_behavior {
    target_origin_id       = "site"
    viewer_protocol_policy = "redirect-to-https"
    allowed_methods        = ["GET", "HEAD"]
    cached_methods         = ["GET", "HEAD"]
    compress               = true
    cache_policy_id        = data.aws_cloudfront_cache_policy.otimizado.id
  }

  restrictions {
    geo_restriction { restriction_type = "none" }
  }
  viewer_certificate { cloudfront_default_certificate = true } # com domínio seu: ACM em us-east-1
}
```

O resultado:

```text saída
Success! The configuration is valid.
```

Com a API e o site **no mesmo domínio**, o navegador não precisa de CORS, e o cookie de login vale para os dois.

Cada mudança leva alguns minutos para chegar a todos os pontos. Faça várias de uma vez.

## Quanto custa

Há dois modos. Nos **planos**, paga-se um valor fixo por mês, sem surpresa; estão em [origem privada, cabeçalhos e planos](/conceitos/origem-privada-cabecalhos-e-planos-do-cloudfront). No modo **por uso**, 1 TB, 10 milhões de pedidos e 2 milhões de execuções de funções são livres por mês. Uma loja com 3 TB e 20 milhões de pedidos na América do Sul, em 1º de janeiro de 2027:

```text Conta do mês
2 TB além do incluído                  2.000 GB  US$    220,00
10 milhões além do incluído  10.000.000 pedidos  US$     22,00
--------------------------------------------------------------
Total do mês                                     US$    242,00
```

Os mesmos 3 TB saindo direto do servidor:

```text Conta do mês
Saída para a internet  2.900 GB  US$    435,00
----------------------------------------------
Total do mês                     US$    435,00
```

O caminho da origem na AWS até a CloudFront é de graça.

## Quando vale

```ramos
Qual é o seu caso?
Site, fotos, vídeos, downloads -> Sim
API chamada pelo navegador, com o site junto -> Sim. Um domínio só, e o WAF na frente
API para outros servidores, na mesma região -> Não. Só acrescenta um passo
Jogo ou protocolo que não é HTTP -> Global Accelerator
Público só da sua cidade, servidor na mesma cidade -> O ganho é menor, mas o preço do GB e a proteção contam
```

## Erros dos primeiros dias

| Sintoma | Causa |
| --- | --- |
| `403` com `AccessDenied` em XML | O arquivo não existe no S3, ou falta a política do bucket para a distribuição |
| `502` ao chamar a origem | Certificado da origem inválido, ou nome diferente do pedido |
| Site velho depois de publicar | [Cache](/conceitos/cache-e-invalidacao-no-cloudfront), e não defeito |
| `403` só no seu domínio | Falta o domínio em *alternate domain names* |
| Login não funciona | O comportamento não repassa cookies à origem |

> [!nao] Origin Shield
>
> Uma camada extra de cache num lugar só, para proteger uma origem fraca. Com ele, pontos do mundo todo que precisam do mesmo arquivo fazem **um** pedido à origem. Cobra por pedido, e vale para origens distantes ou lentas.

> [!atencao] A porta dos fundos
>
> De nada serve a CloudFront na frente se o balanceador continua aceitando o mundo inteiro. Quem descobrir o endereço dele passa por fora do WAF e do cache. Feche com [origem privada](/conceitos/origem-privada-cabecalhos-e-planos-do-cloudfront).
