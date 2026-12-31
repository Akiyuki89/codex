> [!definicao]
>
> O **CloudFront** guarda cópias do seu site em centenas de cidades. O **Route 53** liga o seu domínio a ele. O **ACM** dá o certificado do HTTPS.

> [!analogia] A editora e as bancas
>
> O livro é impresso em um lugar só. Mas ninguém viaja até a gráfica: há uma **banca em cada bairro**. O nome da banca está na lista telefônica, e a gráfica só atende as bancas.

```animacao
banca-em-cada-bairro-terraform
```

## As peças

**O caminho de uma visita**

```fluxo
Route 53: loja.exemplo.com aponta para o CloudFront
CloudFront: confere o certificado e procura a cópia
Se não tem, busca no bucket com uma assinatura
O bucket confere: só atende este CloudFront
```

## Domínio e certificado

```hcl main.tf
terraform {
  required_providers {
    aws = {
      source  = "hashicorp/aws"
      version = "~> 6.0"
    }
  }
}

variable "dominio" {
  type    = string
  default = "loja.exemplo.com"
}

resource "aws_route53_zone" "loja" {
  name = var.dominio
}

resource "aws_acm_certificate" "loja" {
  region            = "us-east-1"
  domain_name       = var.dominio
  validation_method = "DNS"

  lifecycle {
    create_before_destroy = true
  }
}

resource "aws_route53_record" "prova" {
  for_each = {
    for d in aws_acm_certificate.loja.domain_validation_options :
    d.domain_name => d
  }

  zone_id         = aws_route53_zone.loja.zone_id
  name            = each.value.resource_record_name
  type            = each.value.resource_record_type
  records         = [each.value.resource_record_value]
  ttl             = 60
  allow_overwrite = true
}

resource "aws_acm_certificate_validation" "loja" {
  region                  = "us-east-1"
  certificate_arn         = aws_acm_certificate.loja.arn
  validation_record_fqdns = [for r in aws_route53_record.prova : r.fqdn]
}
```

A AWS pede uma prova de que o domínio é seu: “crie este registro de DNS”. O Terraform cria, e o último recurso **espera** a aprovação.

O `region = "us-east-1"` é obrigatório: o CloudFront só lê certificados de lá. Desde a versão 6 do provider, basta essa linha. Antes, era preciso um segundo provider com [alias](/conceitos/providers-para-modulos).

## O bucket privado e a distribuição

```hcl site.tf
resource "aws_s3_bucket" "site" {
  bucket = "loja-site-exemplo"
}

resource "aws_cloudfront_origin_access_control" "site" {
  name                              = "loja-site"
  origin_access_control_origin_type = "s3"
  signing_behavior                  = "always"
  signing_protocol                  = "sigv4"
}

data "aws_cloudfront_cache_policy" "otimizada" {
  name = "Managed-CachingOptimized"
}

resource "aws_cloudfront_distribution" "site" {
  enabled             = true
  aliases             = [var.dominio]
  default_root_object = "index.html"
  price_class         = "PriceClass_All"

  origin {
    origin_id                = "bucket"
    domain_name              = aws_s3_bucket.site.bucket_regional_domain_name
    origin_access_control_id = aws_cloudfront_origin_access_control.site.id
  }

  default_cache_behavior {
    target_origin_id       = "bucket"
    viewer_protocol_policy = "redirect-to-https"
    allowed_methods        = ["GET", "HEAD"]
    cached_methods         = ["GET", "HEAD"]
    cache_policy_id        = data.aws_cloudfront_cache_policy.otimizada.id
    compress               = true
  }

  viewer_certificate {
    acm_certificate_arn      = aws_acm_certificate_validation.loja.certificate_arn
    ssl_support_method       = "sni-only"
    minimum_protocol_version = "TLSv1.2_2021"
  }

  restrictions {
    geo_restriction {
      restriction_type = "none"
    }
  }
}

data "aws_iam_policy_document" "so_cloudfront" {
  statement {
    actions   = ["s3:GetObject"]
    resources = ["${aws_s3_bucket.site.arn}/*"]
    principals {
      type        = "Service"
      identifiers = ["cloudfront.amazonaws.com"]
    }
    condition {
      test     = "StringEquals"
      variable = "AWS:SourceArn"
      values   = [aws_cloudfront_distribution.site.arn]
    }
  }
}

resource "aws_s3_bucket_policy" "site" {
  bucket = aws_s3_bucket.site.id
  policy = data.aws_iam_policy_document.so_cloudfront.json
}

resource "aws_route53_record" "site" {
  zone_id = aws_route53_zone.loja.zone_id
  name    = var.dominio
  type    = "A"
  alias {
    name                   = aws_cloudfront_distribution.site.domain_name
    zone_id                = aws_cloudfront_distribution.site.hosted_zone_id
    evaluate_target_health = false
  }
}
```

```text terraform validate
Success! The configuration is valid.
```

```text a ordem que o Terraform montou
"aws_acm_certificate_validation.loja" -> "aws_route53_record.prova";
"aws_cloudfront_distribution.site" -> "data.aws_cloudfront_cache_policy.otimizada";
"aws_cloudfront_distribution.site" -> "aws_acm_certificate_validation.loja";
"aws_cloudfront_distribution.site" -> "aws_cloudfront_origin_access_control.site";
"aws_cloudfront_distribution.site" -> "aws_s3_bucket.site";
"aws_route53_record.site" -> "aws_cloudfront_distribution.site";
```

## O que demora

- **Certificado:** de um a trinta minutos. Se passar disso, os servidores de nome do domínio não apontam para o Route 53.
- **Distribuição:** alguns minutos para chegar a todas as cidades.
- **Arquivo novo:** o CloudFront continua servindo o velho até o prazo do cache. Use nomes com hash (`app.8f3a.js`) ou peça uma **invalidação** do `index.html`.

## Conta final

O Route 53 cobra um valor pequeno por zona, por mês. O CloudFront tem uma cota grátis mensal generosa, e um site pequeno costuma caber nela.

> [!sim] Aplique em duas etapas
>
> Primeiro só a zona. Copie os quatro servidores de nome para onde você comprou o domínio. Depois, o resto. Sem isso, a validação do certificado espera para sempre.

> [!nao] Deixar o bucket público e pôr o CloudFront na frente
>
> Quem descobre o endereço do bucket fura a fila, sem cache e sem as suas regras. Com o *origin access control*, isso não acontece.

> [!atencao] Só validado
>
> O código foi conferido pelo provider e o grafo, montado. Não criei domínio nem distribuição de verdade.
