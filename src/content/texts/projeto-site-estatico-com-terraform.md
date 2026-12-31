> [!definicao]
>
> Um projeto inteiro: uma pasta com páginas vira um **site no ar**. Junta bucket, envio de arquivos, tipos e cache.

> [!analogia] A banca de jornal
>
> O jornal de hoje muda todo dia: não adianta estocar. A **revista** é a mesma o mês inteiro: pode encher a prateleira. O `index.html` é o jornal; as imagens são a revista.

```animacao
jornal-e-revista-terraform
```

## O que vamos ter

```arvore
site/
  main.tf  # bucket e envio dos arquivos
  publico/
    index.html
    estilo.css
    logo.svg
```

## As páginas

```html publico/index.html
<!doctype html>
<html lang="pt-BR">
  <head>
    <meta charset="utf-8" />
    <title>Ipê</title>
    <link rel="stylesheet" href="estilo.css" />
  </head>
  <body>
    <img src="logo.svg" alt="Ipê" />
    <h1>No ar com Terraform</h1>
  </body>
</html>
```

```css publico/estilo.css
body {
  font-family: system-ui, sans-serif;
  margin: 3rem;
}
```

## A infraestrutura

```hcl main.tf
terraform {
  required_providers {
    aws = {
      source  = "hashicorp/aws"
      version = "~> 6.0"
    }
  }
}

locals {
  pasta = "${path.module}/publico"

  tipos = {
    html = "text/html; charset=utf-8"
    css  = "text/css; charset=utf-8"
    js   = "text/javascript; charset=utf-8"
    svg  = "image/svg+xml"
    png  = "image/png"
  }
}

resource "aws_s3_bucket" "site" {
  bucket_prefix = "ipe-site-"
}

resource "aws_s3_bucket_public_access_block" "site" {
  bucket                  = aws_s3_bucket.site.id
  block_public_acls       = true
  block_public_policy     = true
  ignore_public_acls      = true
  restrict_public_buckets = true
}

resource "aws_s3_object" "arquivo" {
  for_each = fileset(local.pasta, "**")

  bucket       = aws_s3_bucket.site.id
  key          = each.value
  source       = "${local.pasta}/${each.value}"
  source_hash  = filemd5("${local.pasta}/${each.value}")
  content_type = lookup(local.tipos, element(split(".", each.value), -1), "application/octet-stream")

  cache_control = endswith(each.value, ".html") ? "no-cache" : "public, max-age=86400"
}

output "bucket" {
  value = aws_s3_bucket.site.id
}
```

```text terraform apply
aws_s3_object.arquivo["estilo.css"]: Creation complete after 0s
aws_s3_object.arquivo["logo.svg"]: Creation complete after 0s
aws_s3_object.arquivo["index.html"]: Creation complete after 0s
Apply complete! Resources: 5 added, 0 changed, 0 destroyed.
```

## Conferir como o navegador vê

```bash
aws s3api head-object --bucket "$(terraform output -raw bucket)" --key index.html
```

```text tipo e cache de cada um
index.html  text/html; charset=utf-8	no-cache
estilo.css  text/css; charset=utf-8	public, max-age=86400
logo.svg  image/svg+xml	public, max-age=86400
```

Sem o `content_type`, o S3 diria “arquivo qualquer”, e o navegador **baixaria** a página em vez de mostrar.

## Mudar uma página

```text terraform plan
  # aws_s3_object.arquivo["index.html"] will be updated in-place
Plan: 0 to add, 1 to change, 0 to destroy.
```

Só o arquivo alterado. É o trabalho do `source_hash`.

## Pôr na frente o CloudFront

O bucket está privado, e ninguém consegue abrir ainda. Junte o arquivo `site.tf` do artigo de [CloudFront e Route 53](/conceitos/cloudfront-e-route-53-com-terraform), trocando o bucket pelo deste projeto. Ele traz o endereço HTTPS, o domínio e a permissão de leitura.

## Até onde vale enviar arquivos pelo Terraform

```ramos
Quantos arquivos e com que frequência?
Uma página, um manual, dezenas de arquivos -> Terraform resolve
Um site gerado, com centenas e deploy diário -> aws s3 sync no CI
```

Cada arquivo vira um recurso no estado. Com mil, o plano fica lento. O desenho comum: o Terraform cria **o lugar**, e o CI manda **os arquivos**.

## Próximos passos

- [ ] CloudFront com domínio próprio
- [ ] Página 404 com `custom_error_response`
- [ ] [Backend no S3](/conceitos/backend-s3-do-terraform) e um [workflow](/conceitos/terraform-no-github-actions)

> [!nao] Bucket público com *static website hosting*
>
> Funciona, sem HTTPS no endereço do bucket. É o que muitos tutoriais mostram, e hoje a própria AWS sugere o CloudFront.

> [!atencao] E se eu só quero publicar?
>
> Netlify, Vercel e Cloudflare fazem isso em um minuto, de graça. Este projeto vale pelo que ensina, ou quando a empresa já vive na AWS.
