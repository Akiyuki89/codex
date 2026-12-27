> [!definicao]
>
> O **VPC Service Controls** desenha um **perímetro** em volta de projetos e serviços do Google, como o BigQuery e o Cloud Storage. Os dados não entram nem saem da cerca, mesmo que a pessoa tenha permissão.

> [!analogia] A biblioteca de obras raras
>
> Você tem carteirinha e pode ler tudo. Mas os livros têm **etiqueta**, e o alarme toca na porta. Não importa quem você é: a obra **não sai do prédio**. E a carteirinha roubada não serve para quem está do lado de fora.

```animacao
alarme-da-biblioteca
```

## O que ele evita

| Situação | Só com o IAM | Com o perímetro |
| --- | --- | --- |
| Chave roubada, usada de casa | **Lê tudo** | Barrado |
| Funcionário copia o bucket para o projeto pessoal dele | **Copia** | Barrado |
| Bucket aberto para `allUsers` por engano | **Público** | Barrado |
| Falha de SQL na aplicação | Vaza | Vaza: o pedido vem de dentro |

## Começar pelo ensaio

```hcl perimetro.tf
resource "google_access_context_manager_access_policy" "loja" {
  parent = "organizations/123456789012"
  title  = "loja"
}

# de onde aceitamos gente: a rede do escritório
resource "google_access_context_manager_access_level" "escritorio" {
  parent = "accessPolicies/${google_access_context_manager_access_policy.loja.name}"
  name   = "accessPolicies/${google_access_context_manager_access_policy.loja.name}/accessLevels/escritorio"
  title  = "escritorio"

  basic {
    conditions {
      ip_subnetworks = ["203.0.113.0/24"]
    }
  }
}

resource "google_access_context_manager_service_perimeter" "dados" {
  parent = "accessPolicies/${google_access_context_manager_access_policy.loja.name}"
  name   = "accessPolicies/${google_access_context_manager_access_policy.loja.name}/servicePerimeters/dados"
  title  = "dados"

  # "spec" é o ensaio. Quando estiver certo, vira "status"
  use_explicit_dry_run_spec = true

  spec {
    resources           = ["projects/123456789012"]
    restricted_services = ["storage.googleapis.com", "bigquery.googleapis.com"]
    access_levels       = [google_access_context_manager_access_level.escritorio.name]

    # a esteira de entrega precisa entrar
    ingress_policies {
      ingress_from {
        identities = [google_service_account.deploy.member]
        sources {
          access_level = "*"
        }
      }
      ingress_to {
        resources = ["*"]
        operations {
          service_name = "storage.googleapis.com"
          method_selectors {
            method = "*"
          }
        }
      }
    }
  }
}
```

No ensaio, nada é barrado. Só **aparece no registro** o que seria:

```bash
gcloud logging read \
  'protoPayload.metadata.@type="type.googleapis.com/google.cloud.audit.VpcServiceControlAuditMetadata" AND protoPayload.metadata.dryRun=true' \
  --limit=30 --format=json
```

Leia por duas ou três semanas, com um fechamento de mês no meio. É quando aparece o relatório que alguém roda de casa.

> [!atencao] "Request is prohibited by organization's policy"
>
> A mensagem traz um **identificador único**. Leve-o ao diagnóstico do VPC Service Controls, no painel: ele mostra qual regra, qual projeto e o que falta. Sem isso, a investigação vira tentativa e erro.

> [!atencao] O próprio painel conta como fora
>
> Você, no navegador, em casa, está **fora** da cerca. Sem um nível de acesso, nem você vê o bucket no Console. E serviços como o Cloud Build e o Looker Studio também entram por fora.

> [!nao] Pôr tudo em um perímetro no primeiro dia
>
> Comece com **um** projeto, o que tem os dados mais sensíveis. Muitos perímetros pequenos viram uma teia de exceções. Um grande, com os projetos que conversam, costuma ser mais fácil de manter.

> [!dominio]
>
> A regra de saída é a mais esquecida. Um `egress` para "qualquer projeto", criado para resolver uma integração às pressas, desfaz a proteção: é exatamente por ali que o dado sai. Libere o **projeto** e o **método** específicos, e revise a lista a cada semestre.
