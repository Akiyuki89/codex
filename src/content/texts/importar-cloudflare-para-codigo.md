> [!definicao]
>
> **Importar** é contar ao Terraform sobre algo que **já existe**, para ele passar a cuidar. Nada é criado nem apagado na Cloudflare. No fim, os arquivos descrevem exatamente o que está no ar, e o próximo plano diz "sem mudanças".

> [!analogia] O inventário da casa herdada
>
> Você herdou uma casa cheia. Antes de reformar, anda com uma prancheta e anota cada móvel, **sem tirar nada do lugar**. Só com a lista completa dá para decidir. Quem começa jogando fora descobre tarde que a escritura estava na gaveta.

```animacao
inventario-da-casa-cloudflare
```

## O que o Terraform precisa saber

Duas coisas para cada item:

- o **bloco do recurso**, que descreve como ele é;
- o **bloco `import`**, que diz *qual* item da Cloudflare corresponde a ele.

## Um registro, do começo ao fim

> O Terraform e o provedor aqui são os verdadeiros; a API é uma imitação local, com dois registros "criados no painel".

Primeiro, descubra os códigos:

```text imitação da API: o que existe
r0000000000000000000000000000001  A  www.exemplo.com.br
r0000000000000000000000000000002  MX  exemplo.com.br
```

Escreva só o bloco `import`. O endereço é o ID da zona, uma barra e o ID do registro:

```hcl imports.tf
terraform {
  required_providers {
    cloudflare = {
      source  = "cloudflare/cloudflare"
      version = "~> 5"
    }
  }
}

provider "cloudflare" {}

import {
  to = cloudflare_dns_record.correio
  id = "0123456789abcdef0123456789abcdef/r0000000000000000000000000000002"
}
```

Agora peça ao Terraform para **escrever o resto**:

```text gerar o arquivo a partir do que existe
Plan: 1 to import, 0 to add, 0 to change, 0 to destroy.
resource "cloudflare_dns_record" "correio" {
  comment                 = "feito no painel"
  content                 = "mail.exemplo.com.br"
  data                    = null
  include_shadow_metadata = false
  name                    = "exemplo.com.br"
  priority                = 10
  private_routing         = null
  proxied                 = false
  settings = {
  }
  tags    = []
  ttl     = 3600
  type    = "MX"
  zone_id = "0123456789abcdef0123456789abcdef"
}
```

Leia o resumo com calma: **1 para importar, 0 para criar, 0 para mudar, 0 para destruir**. Só com esses três zeros você continua.

```text aplicar e conferir
Apply complete! Resources: 1 imported, 0 added, 0 changed, 0 destroyed.
No changes. Your infrastructure matches the configuration.
```

O registro agora tem dono. Limpe o arquivo gerado (os `null` podem sair), dê um nome bom e apague os blocos `import`.

## E quando são trezentos

Um por um não dá. O **`cf-terraforming`**, da própria Cloudflare, lê a conta e escreve os dois blocos:

```bash
cf-terraforming generate --zone $ZONA --resource-type cloudflare_dns_record > dns.tf
cf-terraforming import   --zone $ZONA --resource-type cloudflare_dns_record \
  --modern-import-block >> imports.tf
```

Estes comandos vêm da documentação de dezembro de 2026. Os nomes gerados são feios (`terraform_managed_resource_...`). Renomeie **antes** de aplicar.

## Uma ordem segura

**Uma semana por vez**

```fluxo
Escolha uma pasta pequena: o DNS de um domínio
Gere, renomeie e confira o plano com três zeros
Aplique e peça revisão no Git
Avise a equipe: DNS agora muda só por arquivo
Só então passe para as regras
```

> [!nao] Token fraco enganando
>
> Se o token **não pode ler** um produto, a ferramenta gera o item vazio. O plano mostra que vai mudar e **remover** as regras. Quem aplica sem ler perde o WAF inteiro. Três zeros, ou pare.

## Nem tudo importa igual

Algumas configurações não têm importação e aparecem como "criar". Nesses casos, a documentação pede para conferir se cada valor escrito é **igual** ao atual antes de aplicar. Segredos também não vêm: o valor de uma chave nunca é devolvido pela API.

> [!atencao] Três zeros
>
> Importar bem é não mudar nada. O plano é a prova, e a primeira mudança de verdade vem depois, num commit separado.
