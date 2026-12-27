> [!definicao]
>
> Sozinho, o [Terraform](/conceitos/terraform-na-digitalocean) guarda no seu computador a lista do que criou, o **estado**. Em time, essa lista precisa ficar em um lugar só, com trava e histórico. O [Spaces](/conceitos/spaces) serve para isso.

> [!analogia] O caderno da obra
>
> Se cada pedreiro tem o próprio caderno, um derruba a parede que o outro acabou de levantar. A obra boa tem **um caderno só**, preso com corrente na entrada. Quem vai mexer **pendura a plaquinha “em uso”**. E, antes de quebrar algo, mostra o desenho ao mestre.

```animacao
quadro-da-obra-digitalocean
```

## O bucket do estado

Crie-o **fora** do projeto que vai usá-lo, privado e com versões guardadas. O estado contém senhas em texto aberto: trate o bucket como um cofre.

```hcl estado/main.tf
resource "digitalocean_spaces_bucket" "estado" {
  name   = "quiosque-estado"
  region = "nyc3"
  acl    = "private"

  versioning {
    enabled = true
  }

  lifecycle {
    prevent_destroy = true
  }
}
```

## Apontar para ele

```hcl producao/versoes.tf
terraform {
  required_version = ">= 1.11"

  required_providers {
    digitalocean = {
      source  = "digitalocean/digitalocean"
      version = "~> 2.115"
    }
  }

  backend "s3" {
    endpoints = {
      s3 = "https://nyc3.digitaloceanspaces.com"
    }
    bucket       = "quiosque-estado"
    key          = "producao/terraform.tfstate"
    region       = "us-east-1"
    use_lockfile = true

    skip_credentials_validation = true
    skip_requesting_account_id  = true
    skip_metadata_api_check     = true
    skip_region_validation      = true
    skip_s3_checksum            = true
  }
}
```

O Spaces fala a língua do S3, por isso o tipo é `s3`. A `region` é um valor fixo que a biblioteca exige; a região de verdade está no endereço. As linhas `skip_` desligam conferências que só existem na AWS. `use_lockfile` é a plaquinha “em uso”.

```bash
export AWS_ACCESS_KEY_ID="$CHAVE_DO_SPACES"
export AWS_SECRET_ACCESS_KEY="$SEGREDO_DO_SPACES"
terraform init -migrate-state
```

Apesar do nome, são as [chaves do Spaces](/conceitos/acesso-ao-spaces). Crie uma limitada a esse bucket.

## Separar os ambientes

```arvore
infra/
  modulos/
    api/
  teste/
    main.tf
    versoes.tf
  producao/
    main.tf
    versoes.tf
```

Cada pasta tem o próprio estado e chama os mesmos módulos com tamanhos diferentes. Um erro em `teste` não tem como apagar `producao`. O ideal é ir além e usar um [time](/conceitos/times-e-papeis-na-digitalocean) da DigitalOcean para cada um, com tokens diferentes.

## O plano no pull request

```yaml .github/workflows/infra.yml
name: infra
on:
  pull_request:
    paths: ["infra/**"]
  push:
    branches: [main]
    paths: ["infra/**"]

permissions:
  contents: read

concurrency: infra-producao

jobs:
  terraform:
    runs-on: ubuntu-latest
    environment: ${{ github.event_name == 'push' && 'producao' || 'plano' }}
    defaults:
      run:
        working-directory: infra/producao
    env:
      DIGITALOCEAN_TOKEN: ${{ secrets.DIGITALOCEAN_TOKEN }}
      AWS_ACCESS_KEY_ID: ${{ secrets.SPACES_CHAVE }}
      AWS_SECRET_ACCESS_KEY: ${{ secrets.SPACES_SEGREDO }}
    steps:
      - uses: actions/checkout@v7
      - uses: hashicorp/setup-terraform@v4
      - run: terraform fmt -check -recursive
      - run: terraform init -input=false
      - run: terraform validate
      - run: terraform plan -input=false -out=plano.bin
      - if: github.event_name == 'push'
        run: terraform apply -input=false plano.bin
```

No ambiente `plano`, use um token **só de leitura**. No ambiente `producao`, exija a aprovação de uma pessoa nas configurações do GitHub. Leia no plano a linha final: “N to destroy” maior que zero pede explicação.

## Trazer o que foi criado no clique

```hcl importar.tf
import {
  to = digitalocean_droplet.antigo
  id = "123456789"
}

resource "digitalocean_droplet" "antigo" {
  name   = "web-antigo"
  region = "nyc3"
  size   = "s-1vcpu-2gb"
  image  = "ubuntu-26-04-x64"
}
```

Rode `terraform plan` e ajuste o arquivo até o plano dizer que nada muda. Só então aplique. O jeito de escrever o `id` de cada recurso está no fim da página dele na documentação do provider.

## Quando alguém mexe no painel

O plano mostra a diferença, chamada **drift**. Escolha: ou o arquivo aprende a mudança, ou o `apply` desfaz. Um plano agendado toda manhã avisa cedo.

> [!atencao] Trava esquecida
>
> Se o computador cair no meio, a trava fica. Confira que ninguém está aplicando e use `terraform force-unlock` com o código que a mensagem mostra.

> [!nao] Estado no Git
>
> Além das senhas, duas pessoas com cópias diferentes estragam a infraestrutura. Ponha `*.tfstate*` e `.terraform/` no `.gitignore`. O arquivo `.terraform.lock.hcl`, esse sim, vai para o Git.
