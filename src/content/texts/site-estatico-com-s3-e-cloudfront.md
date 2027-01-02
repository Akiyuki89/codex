> [!definicao]
>
> Um **site estático** é feito só de arquivos prontos: HTML, CSS, JavaScript e imagens. Não há programa rodando no servidor. Na AWS, os arquivos moram no [S3](/conceitos/amazon-s3), e o [CloudFront](/conceitos/amazon-cloudfront) os entrega perto do visitante, com HTTPS.

> [!analogia] O outdoor na estrada
>
> Um atendente explica as ofertas a um carro de cada vez, e com mil carros a fila para. Um **outdoor** mostra a mesma coisa para todos, sem se cansar. Trocar o cartaz é trabalho de uma noite. E ninguém precisa ter a chave da **gráfica** onde o cartaz foi impresso.

```animacao
outdoor-na-estrada-aws
```

## O desenho

**Um visitante abre a loja**

```fluxo
quitandadajandira.com.br | o Route 53 aponta para o CloudFront
CloudFront | HTTPS, e a cópia guardada perto do visitante
Função pequena | acerta o endereço: /sobre vira /sobre/index.html
S3 | só na primeira vez; o bucket não abre para mais ninguém
```

O S3 tem um modo próprio de "hospedar site". Ele exige bucket **público** e **não tem HTTPS**, e por isso ficou para testes. A própria documentação sugere o CloudFront ou o **Amplify Hosting**, que monta isto tudo por você a partir do repositório. Aqui fazemos à mão, para saber o que existe embaixo.

## Os arquivos

```arvore
site
├── index.html
├── sobre
│   └── index.html
└── assets
    ├── app.3f9a1c.js # o código muda quando o conteúdo muda
    └── estilo.b27e04.css
```

Vite, Astro, Next.js (exportado) e Angular já geram assim. Aquele pedaço no nome é a chave de um bom cache.

## A infraestrutura

```hcl site.tf
terraform {
  required_providers {
    aws = { source = "hashicorp/aws" }
  }
}
resource "aws_s3_bucket" "site" {
  bucket = "quitanda-site-producao"
}
resource "aws_cloudfront_origin_access_control" "site" {
  name                              = "quitanda-site"
  origin_access_control_origin_type = "s3"
  signing_behavior                  = "always"
  signing_protocol                  = "sigv4"
}
resource "aws_cloudfront_function" "endereco" {
  name    = "quitanda-endereco"
  runtime = "cloudfront-js-2.0"
  code    = file("endereco.js")
}
resource "aws_cloudfront_distribution" "site" {
  enabled             = true
  default_root_object = "index.html"
  aliases             = ["quitandadajandira.com.br"]

  origin {
    origin_id                = "s3"
    domain_name              = aws_s3_bucket.site.bucket_regional_domain_name
    origin_access_control_id = aws_cloudfront_origin_access_control.site.id
  }

  default_cache_behavior {
    target_origin_id       = "s3"
    viewer_protocol_policy = "redirect-to-https"
    allowed_methods        = ["GET", "HEAD"]
    cached_methods         = ["GET", "HEAD"]
    compress               = true
    cache_policy_id        = "658327ea-f89d-4fab-a63d-7e88639e58f6" # CachingOptimized

    function_association {
      event_type   = "viewer-request"
      function_arn = aws_cloudfront_function.endereco.arn
    }
  }

  viewer_certificate {
    acm_certificate_arn      = var.certificado # criado em us-east-1
    ssl_support_method       = "sni-only"
    minimum_protocol_version = "TLSv1.2_2021"
  }

  restrictions {
    geo_restriction { restriction_type = "none" }
  }
}
resource "aws_s3_bucket_policy" "site" {
  bucket = aws_s3_bucket.site.id
  policy = jsonencode({
    Version = "2012-10-17"
    Statement = [{
      Effect    = "Allow"
      Principal = { Service = "cloudfront.amazonaws.com" }
      Action    = "s3:GetObject"
      Resource  = "${aws_s3_bucket.site.arn}/*"
      Condition = { StringEquals = { "AWS:SourceArn" = aws_cloudfront_distribution.site.arn } }
    }]
  })
}
variable "certificado" { type = string }
```

```bash
terraform init -input=false >/dev/null && terraform validate
```

```text saída
Success! The configuration is valid.
```

O Terraform conferiu a escrita. Nada foi criado na AWS: uma distribuição de verdade leva alguns minutos para ficar pronta.

O coração é a dupla **OAC e política**. O *origin access control* faz o CloudFront assinar cada pedido ao S3, e a política do bucket só aceita **esta** distribuição. Sem a linha do `SourceArn`, qualquer conta da AWS poderia criar um CloudFront apontando para o seu bucket.

O certificado precisa estar em **us-east-1**, mesmo com tudo em São Paulo. E vale anexar a política pronta `SecurityHeadersPolicy`, que manda o navegador usar só HTTPS.

## A função do endereço

O `default_root_object` só resolve a raiz. Quem abre `/sobre` pede ao S3 um arquivo chamado `sobre`, que não existe. Uma [função de borda](/conceitos/cloudfront-functions-e-lambda-edge) acerta:

```js endereco.js
function handler(event) {
  var pedido = event.request, ultimo = pedido.uri.split("/").pop();
  if (ultimo === "") pedido.uri += "index.html";            // /sobre/
  else if (!ultimo.includes(".")) pedido.uri += "/index.html"; // /sobre
  return pedido;
}
```

```text Testada no computador
/                        -> /index.html
/sobre                   -> /sobre/index.html
/sobre/                  -> /sobre/index.html
/assets/app.3f9a1c.js    -> /assets/app.3f9a1c.js
```

**E se for um aplicativo de uma página só** (React Router, Vue Router)? Aí existe um único HTML, e todo endereço sem ponto deve cair nele. Troque as duas linhas do `if` por `if (!ultimo.includes(".")) pedido.uri = "/index.html";`. Muitos tutoriais mandam transformar o erro 404 em `index.html` nas respostas de erro do CloudFront. Funciona, e esconde erros de verdade: uma imagem que falta passa a devolver HTML com código 200.

## Publicar

```bash publica.sh
B=s3://quitanda-site-producao

# 1. arquivos com código no nome: nunca mudam, podem ficar um ano
aws s3 sync site/assets $B/assets --no-progress \
  --cache-control "public, max-age=31536000, immutable"

# 2. o HTML por último: o navegador sempre pergunta se mudou
aws s3 sync site $B --exclude "assets/*" --delete --no-progress \
  --cache-control "no-cache"

# 3. tira o HTML antigo das cópias espalhadas
# aws cloudfront create-invalidation --distribution-id $DIST --paths "/*"
```

```text saída
upload: site/assets/app.3f9a1c.js to s3://quitanda-site-producao/assets/app.3f9a1c.js
upload: site/assets/estilo.b27e04.css to s3://quitanda-site-producao/assets/estilo.b27e04.css
upload: site/index.html to s3://quitanda-site-producao/index.html
upload: site/sobre/index.html to s3://quitanda-site-producao/sobre/index.html
```

(Saída de um [emulador](/conceitos/emular-a-aws-no-computador-com-moto-e-localstack).)

A ordem importa. Se o HTML novo subir antes, alguém o abre e pede um `app.js` que ainda não chegou: tela branca. E os `assets` antigos **não** são apagados na hora, porque quem está com a página aberta desde ontem ainda vai pedi-los. Limpe-os com uma regra de [ciclo de vida](/conceitos/classes-de-armazenamento-e-ciclo-de-vida-no-s3), ou semanas depois.

Para voltar atrás, publique a pasta da versão anterior. O [GitHub Actions](/conceitos/github-actions-com-a-aws) faz isso a cada push, com um papel temporário em vez de chave.

## Quanto custa

50 mil visitas por mês, cada uma com 2 MB e 20 arquivos:

```text Conta do mês
S3 Standard, guardar                                1 GB  US$      0,04
S3, leituras                             50.000 leituras  US$      0,03
CloudFront, entrega na América do Sul             100 GB  US$     11,00
CloudFront, pedidos HTTPS              1.000.000 pedidos  US$      2,20
-----------------------------------------------------------------------
Total do mês                                              US$     13,27
```

Preços de São Paulo em 1º de janeiro de 2027, sem nenhum desconto. Há também os **planos de preço fixo** do CloudFront. O gratuito inclui 1 milhão de pedidos e 100 GB por mês, e este site cabe nele. Entre o S3 e o CloudFront não se paga tráfego.

## Não abriu

```ramos
O que aparece?
AccessDenied em XML, na página toda -> A política do bucket não tem o ARN desta distribuição, ou o arquivo não existe
Só a página inicial abre -> Falta a função do endereço
Publiquei e continua o antigo -> O HTML ficou com cache: veja o cache-control e a invalidação
Certificado recusado ao criar -> Ele não está em us-east-1, ou ainda não foi validado
CSS chega como text/plain -> O arquivo subiu sem o tipo certo: use aws s3 sync
```

O primeiro confunde muito: o S3 responde 403 também para arquivo que **não existe**, quando quem pede não pode listar o bucket.

> [!atencao] Não há segredo em site estático
>
> Tudo o que está no JavaScript é público, inclusive aquela chave "escondida" em variável de ambiente no build. Chave de pagamento, senha e token ficam em uma [API](/conceitos/api-serverless-na-aws-login-com-cognito), do lado de trás.
