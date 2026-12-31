> [!definicao]
>
> O provider **`google`** fala com o Google Cloud. Ele precisa do seu **login**, do **projeto** e da **região**. E há uma etapa que só existe aqui: ligar a **API** de cada serviço.

> [!analogia] Os disjuntores da casa nova
>
> A casa está pronta, com tomadas em todas as paredes. Mas os **disjuntores vêm desligados**. Antes de ligar a geladeira, suba o disjuntor da cozinha.

```animacao
disjuntores-desligados-terraform
```

## Entrar

```bash
gcloud auth login
gcloud auth application-default login
gcloud config set project loja-producao
```

São **dois** logins. O primeiro é para o comando `gcloud`. O segundo é para programas, como o Terraform. Esquecer o segundo é o tropeço mais comum.

## Configurar

```hcl main.tf
terraform {
  required_providers {
    google = {
      source  = "hashicorp/google"
      version = "~> 8.0"
    }
  }
}

variable "projeto" {
  type        = string
  description = "ID do projeto, e não o nome."
}

provider "google" {
  project = var.projeto
  region  = "southamerica-east1"
  zone    = "southamerica-east1-a"

  default_labels = {
    sistema    = "loja"
    criado-por = "terraform"
  }
}

resource "google_project_service" "apis" {
  for_each = toset([
    "compute.googleapis.com",
    "run.googleapis.com",
    "sqladmin.googleapis.com",
  ])

  service            = each.key
  disable_on_destroy = false
}
```

```text terraform validate
Success! The configuration is valid.
```

`disable_on_destroy = false` é uma proteção: sem isso, um `terraform destroy` desliga a API para **o projeto inteiro**, inclusive o que não é seu.

## O erro que todo mundo vê

```text sem a API ligada
Error 403: Compute Engine API has not been used in project 123456789
before or it is disabled.
```

Não é falta de permissão. É o disjuntor. Depois de ligar, espere um ou dois minutos.

## Diferenças para quem vem da AWS

| | AWS | Google Cloud |
| --- | --- | --- |
| Caixa que separa tudo | Conta | **Projeto** |
| Rede | Vive em uma região | É **global**; a sub-rede tem região |
| Etiqueta | `tags` | `labels`, só minúsculas |
| Ligar o serviço | Já vem ligado | `google_project_service` |

## No robô

Sem chave em arquivo: o GitHub Actions entra por [Workload Identity Federation](/conceitos/workload-identity-federation), com a mesma ideia do [OIDC na AWS](/conceitos/oidc-para-o-terraform).

> [!sim] Passe o projeto por variável
>
> O mesmo código serve à homologação e à produção, cada uma no seu projeto.

> [!nao] Baixar a chave JSON de uma conta de serviço
>
> Ela não vence e costuma acabar no Git. Muitas empresas proíbem a criação dessas chaves.

> [!atencao] google e google-beta
>
> O segundo provider traz recursos em fase de testes. Use só nos blocos que precisam, com `provider = google-beta`.
