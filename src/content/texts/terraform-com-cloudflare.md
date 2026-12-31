> [!definicao]
>
> Com o **Terraform**, a configuração da Cloudflare vira **arquivos de texto**. Você escreve como quer que fique, ele compara com o que existe e mostra a diferença. Se você concordar, ele aplica. O histórico fica no Git, com data e autor.

> [!analogia] A partitura da orquestra
>
> Cada músico até sabe tocar de ouvido. Mas a **partitura** garante que o concerto de hoje saia igual ao de ontem, em outra cidade, com outro maestro. Se um violino desafina da folha, todos notam. Os arquivos do Terraform são a partitura.

```animacao
partitura-da-orquestra-cloudflare
```

## O que você precisa

O programa `terraform` e um [token](/conceitos/tokens-de-api-da-cloudflare) com permissão de editar DNS no domínio. O token vai na variável `CLOUDFLARE_API_TOKEN`, e **nunca** dentro do arquivo.

> Nas execuções abaixo, o Terraform e o provedor da Cloudflare são **os verdadeiros** (provedor 5.30.0). A API do outro lado é uma **imitação** neste computador, para não precisar de conta.

## O primeiro arquivo

```hcl main.tf
terraform {
  required_providers {
    cloudflare = {
      source  = "cloudflare/cloudflare"
      version = "~> 5"
    }
  }
}

provider "cloudflare" {} # lê o token da variável de ambiente

variable "zona" {
  description = "ID da zona, na página inicial do domínio"
  type        = string
}

resource "cloudflare_dns_record" "www" {
  zone_id = var.zona
  name    = "www.exemplo.com.br"
  type    = "A"
  content = "203.0.113.10"
  ttl     = 1
  proxied = true
}
```

`ttl = 1` quer dizer "automático". `proxied = true` é a nuvem laranja.

## Planejar

Depois de `terraform init`, que baixa o provedor, peça o plano:

```text terraform plan
Terraform used the selected providers to generate the following execution
plan. Resource actions are indicated with the following symbols:
  + create
Terraform will perform the following actions:
  # cloudflare_dns_record.www will be created
  + resource "cloudflare_dns_record" "www" {
      + content                 = "203.0.113.10"
      + name                    = "www.exemplo.com.br"
      + proxied                 = true
      + ttl                     = 1
      + type                    = "A"
      + zone_id                 = "0123456789abcdef0123456789abcdef"
    }
Plan: 1 to add, 0 to change, 0 to destroy.
```

O `+` quer dizer "vou criar". Tirei as linhas de campos que só se conhecem depois. **Nada mudou ainda.**

## Aplicar

```text terraform apply
cloudflare_dns_record.www: Creating...
cloudflare_dns_record.www: Creation complete after 0s [id=r0000000000000000000000000000001]
Apply complete! Resources: 1 added, 0 changed, 0 destroyed.
```

No dia a dia, rode sem `-auto-approve`: ele mostra o plano de novo e espera você escrever `yes`. Rodando outra vez, não há o que fazer:

```text terraform plan, logo depois
No changes. Your infrastructure matches the configuration.
```

## Alguém mexeu no painel

Agora, uma pessoa troca o IP direto no painel, com pressa. O arquivo continua dizendo o antigo. O próximo plano conta:

```text depois de uma mudança feita por fora
  ~ update in-place
  # cloudflare_dns_record.www will be updated in-place
  ~ resource "cloudflare_dns_record" "www" {
      ~ content                 = "198.51.100.7" -> "203.0.113.10"
Plan: 0 to add, 1 to change, 0 to destroy.
```

O nome disso é **drift**, ou deriva. A seta mostra que o Terraform vai **voltar** para o que está no arquivo. Se a mudança da pessoa era boa, ponha no arquivo. Se não, aplique.

> [!nao] Escolha um dono
>
> Cada coisa deve ter **um** lugar de mudança: o arquivo ou o painel. Os dois juntos fazem a correção de sexta à noite sumir na segunda de manhã.

## Avisar sozinho

`terraform plan -detailed-exitcode` termina com código **2** quando há diferença. Um trabalho agendado por dia, só com o plano, avisa a equipe:

```text o código de saída
saiu com 2
```

## Organizar

A documentação recomenda **uma pasta por domínio e por produto**, cada uma com o seu estado:

```arvore
cf-config
  loja
    exemplo.com.br
      dns
      regras-de-cache
      waf
```

Assim, um erro no DNS não encosta no WAF, e o token de cada pasta pode menos.

O **estado** é o arquivo em que o Terraform anota o que criou. Em equipe, guarde num lugar comum. O próprio R2 serve, porque fala a língua do S3. Ele pode conter dados sensíveis: feche o acesso.

## Exemplos antigos

A versão 5 mudou nomes. Se achar `cloudflare_record`, é da 4; hoje é `cloudflare_dns_record`. Existe guia de migração oficial. Para regras novas, o recurso é `cloudflare_ruleset`, o mesmo [motor de regras](/conceitos/motor-de-regras-da-cloudflare) do painel.

> [!atencao] Plano antes, sempre
>
> Leia a última linha do plano. "1 para destruir" onde você esperava "1 para mudar" é motivo para parar.
