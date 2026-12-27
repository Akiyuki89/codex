> [!definicao]
>
> O **Cloud Build** executa uma sequência de passos em contêineres, em máquinas do Google. Serve para testar, construir imagens e publicar. Você paga pelos **minutos** em que ele roda.

> [!analogia] A cozinha alugada
>
> Você manda a **receita**. Alguém abre a cozinha, põe um cozinheiro **especialista** em cada passo, e todos usam a **mesma bancada**. No fim, o prato sai, a cozinha é lavada e fechada. Nada sobra para o próximo.

```animacao
cozinha-alugada-gcp
```

## A receita

```yaml cloudbuild.yaml
steps:
  - id: testar
    name: node:24-alpine
    script: |
      npm ci
      npm test

  - id: construir
    name: gcr.io/cloud-builders/docker
    args:
      - build
      - --tag=${_IMAGEM}:$SHORT_SHA
      - .

substitutions:
  _IMAGEM: southamerica-east1-docker.pkg.dev/loja-prod/imagens/api

# enviadas no fim, e só se tudo deu certo
images:
  - ${_IMAGEM}:$SHORT_SHA

options:
  logging: CLOUD_LOGGING_ONLY
  requestedVerifyOption: VERIFIED # gera a prova de origem da imagem

timeout: 900s
```

Os passos rodam em ordem. Para rodar juntos, use `waitFor`. Todos enxergam a pasta `/workspace`: o que um grava, o próximo lê.

```bash
gcloud builds submit --config=cloudbuild.yaml --region=southamerica-east1 \
  --substitutions=SHORT_SHA=$(git rev-parse --short HEAD) .
```

## Começar sozinho

```hcl gatilho.tf
resource "google_service_account" "construtor" {
  account_id   = "construtor"
  display_name = "Constrói e publica imagens"
}

resource "google_project_iam_member" "construtor" {
  for_each = toset([
    "roles/logging.logWriter",
    "roles/artifactregistry.writer",
  ])
  project = "loja-prod"
  role    = each.key
  member  = google_service_account.construtor.member
}

resource "google_cloudbuild_trigger" "principal" {
  name            = "api-na-main"
  location        = "southamerica-east1"
  service_account = google_service_account.construtor.id
  filename        = "cloudbuild.yaml"

  github {
    owner = "loja"
    name  = "api"
    push {
      branch = "^main$"
    }
  }

  included_files = ["src/**", "package*.json", "Dockerfile", "cloudbuild.yaml"]
}
```

Antes do primeiro gatilho, conecte o repositório uma vez, pelo painel.

> [!atencao] Segredos entram por variável, e não por argumento
>
> Declare em `availableSecrets` e use `secretEnv` no passo. Um segredo escrito em `args` ou em `substitutions` aparece na tela do build, para todo mundo que pode vê-lo.

## Pool comum ou privado

| | Comum | Privado |
| --- | --- | --- |
| Rede | Internet | Alcança a sua VPC |
| Máquinas | Poucos tamanhos | Mais tamanhos e mais disco |
| Quando | Quase sempre | Migrar um banco privado, publicar em um GKE fechado |

> [!nao] Pedido de mudança de estranhos
>
> Em um repositório aberto, qualquer um pode mandar um pedido que altera o `cloudbuild.yaml` e roda **com a sua conta de serviço**. Exija um comentário `/gcbrun` de alguém do time antes de rodar, e dê a esse gatilho uma conta sem poder de publicar.

> [!dominio]
>
> A imagem mais rápida é a que não foi refeita. Copie o `package.json` e instale **antes** de copiar o código, use uma base pequena e aproveite o cache. Trocar a máquina por outra maior costuma ser a segunda coisa a tentar: o build que baixa a internet inteira demora o mesmo em qualquer tamanho.
