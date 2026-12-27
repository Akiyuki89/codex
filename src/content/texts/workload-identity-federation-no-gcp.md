> [!definicao]
>
> A **Workload Identity Federation** permite que um programa **fora** do Google Cloud entre com a identidade que ele já tem no lugar de origem. Nenhuma chave é criada, copiada ou guardada.

> [!analogia] Passaporte na fronteira
>
> Você não precisa de uma segunda certidão de nascimento para entrar em outro país. Mostra o **passaporte** do seu, o fiscal confere o emissor e carimba um **visto curto**.
>
> O GitHub emite o passaporte. O Google confere e dá o visto de uma hora.

```animacao
passaporte-do-github
```

## As peças

| Peça | O que é |
| --- | --- |
| **Pool** | O balcão que recebe identidades de fora |
| **Provider** | O emissor em quem o balcão confia, como o GitHub |
| **Mapeamento de atributos** | Quais campos do passaporte interessam |
| **Condição** | Quem pode chegar ao balcão |

## O caminho do token

**Do GitHub ao Google**

```fluxo
O GitHub emite um token OIDC para aquele job
O job entrega o token ao serviço STS do Google
O STS confere o emissor e a condição
O STS devolve um token federado curto
O job chama as APIs do Google Cloud
```

## Montar para o GitHub Actions

```hcl federacao.tf
data "google_project" "loja" {
  project_id = "loja-prod"
}

resource "google_iam_workload_identity_pool" "github" {
  workload_identity_pool_id = "github"
  display_name              = "GitHub Actions"
}

resource "google_iam_workload_identity_pool_provider" "github" {
  workload_identity_pool_id          = google_iam_workload_identity_pool.github.workload_identity_pool_id
  workload_identity_pool_provider_id = "loja"
  display_name                       = "Repositorios da Loja"

  oidc {
    issuer_uri = "https://token.actions.githubusercontent.com"
  }

  attribute_mapping = {
    "google.subject"          = "assertion.sub"
    "attribute.repository_id" = "assertion.repository_id"
    "attribute.ref"           = "assertion.ref"
  }

  # números, e não nomes: um nome apagado pode ser registrado por outra pessoa
  attribute_condition = "assertion.repository_owner_id == '9876543' && assertion.ref == 'refs/heads/main'"
}

# só os jobs DAQUELE repositório publicam imagens
resource "google_project_iam_member" "github_imagens" {
  project = "loja-prod"
  role    = "roles/artifactregistry.writer"
  member  = "principalSet://iam.googleapis.com/projects/${data.google_project.loja.number}/locations/global/workloadIdentityPools/${google_iam_workload_identity_pool.github.workload_identity_pool_id}/attribute.repository_id/123456789"
}
```

O endereço em `member` parece um palavrão, mas é uma frase: *todas as identidades do balcão `github` cujo `repository_id` é 123456789*.

O fluxo de trabalho pronto está em [GitHub Actions no Google Cloud](/conceitos/github-actions-no-gcp).

> [!nao] Esquecer a condição
>
> O emissor do GitHub é o **mesmo** para todos os repositórios do mundo. Sem condição, a sua porta confia em qualquer um que tenha uma conta no GitHub.

## Direto ou por uma conta de serviço

| Forma | Como | Quando |
| --- | --- | --- |
| **Direta** | O papel vai para o `principalSet` | Padrão recomendado |
| **Impersonation** | O `principalSet` pode vestir uma conta de serviço | Serviços que ainda não aceitam a forma direta |

## Workload e Workforce

| | Workload | Workforce |
| --- | --- | --- |
| Para quem | Programas | **Pessoas** |
| Emissor típico | GitHub, AWS, Azure, Kubernetes | Entra ID, Okta |
| O que evita | Chaves de conta de serviço | Criar uma conta Google para cada funcionário |

> [!dominio]
>
> Crie os pools em um **projeto separado**, só para isso, e bloqueie a criação de providers nos outros com a política `iam.workloadIdentityPoolProviders`. Senão, quem administra um projeto qualquer pode abrir uma porta nova para o mundo, sem ninguém notar.
