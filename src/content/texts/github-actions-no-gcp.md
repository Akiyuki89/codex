> [!definicao]
>
> Dá para publicar no Google Cloud a partir do **GitHub Actions** usando a [federação de identidade](/conceitos/workload-identity-federation-no-gcp). O GitHub emite um token para o job, e o Google o aceita. Não há chave para vazar.

> [!analogia] O crachá do dia
>
> O entregador não recebe a **cópia da chave** do prédio. A cada visita, a empresa dele confirma quem é, e a portaria imprime um **crachá que vence hoje** e só abre a doca.

```animacao
cracha-do-entregador
```

## Publicar no Cloud Run

```yaml .github/workflows/publicar.yml
name: publicar
on:
  push:
    branches: [main]

permissions:
  contents: read
  id-token: write # deixa o job pedir o token

concurrency:
  group: producao

env:
  REGIAO: southamerica-east1
  IMAGEM: southamerica-east1-docker.pkg.dev/loja-prod/imagens/api

jobs:
  publicar:
    runs-on: ubuntu-latest
    environment: producao
    timeout-minutes: 15
    steps:
      - uses: actions/checkout@v7

      - uses: google-github-actions/auth@v3
        with:
          project_id: loja-prod
          workload_identity_provider: projects/123456789012/locations/global/workloadIdentityPools/github/providers/loja

      - uses: google-github-actions/setup-gcloud@v3

      - name: Constrói e envia
        id: imagem
        run: |
          gcloud auth configure-docker "${REGIAO}-docker.pkg.dev" --quiet
          docker build --tag "${IMAGEM}:${GITHUB_SHA}" .
          docker push "${IMAGEM}:${GITHUB_SHA}"
          digest=$(docker inspect --format='{{index .RepoDigests 0}}' "${IMAGEM}:${GITHUB_SHA}")
          echo "digest=${digest}" >> "$GITHUB_OUTPUT"

      - name: Sobe sem tráfego
        env:
          DIGEST: ${{ steps.imagem.outputs.digest }}
        run: |
          gcloud run deploy api --region="$REGIAO" --image="$DIGEST" \
            --no-traffic --tag=candidata

      - name: Testa a candidata
        run: |
          url=$(gcloud run services describe api --region="$REGIAO" --format=json \
            | jq -r '.status.traffic[] | select(.tag=="candidata") | .url')
          curl --fail --retry 5 --retry-all-errors "$url/saude"

      - name: Vira a chave
        run: gcloud run services update-traffic api --region="$REGIAO" --to-tags=candidata=100
```

## Quem recebe os papéis

Na forma **direta**, o papel vai para o repositório, sem conta de serviço no meio:

```hcl papeis.tf
locals {
  repositorio = "principalSet://iam.googleapis.com/projects/${data.google_project.loja.number}/locations/global/workloadIdentityPools/github/attribute.repository_id/123456789"
}

resource "google_project_iam_member" "publica" {
  project = "loja-prod"
  role    = "roles/run.developer"
  member  = local.repositorio
}

# publicar um serviço é "vestir" a conta com que ele roda
resource "google_service_account_iam_member" "veste" {
  service_account_id = google_service_account.api.name
  role               = "roles/iam.serviceAccountUser"
  member             = local.repositorio
}
```

> [!atencao] `Permission 'iam.serviceaccounts.actAs' denied`
>
> É o segundo bloco que falta. É o erro mais comum da primeira publicação.

## Terraform em dois tempos

| Momento | Identidade | Faz |
| --- | --- | --- |
| **Pedido de mudança** | Só lê | `terraform plan`, e publica o resultado no pedido |
| **Depois do merge** | Escreve | `terraform apply`, com aprovação do ambiente |

A condição da federação do outro artigo aceita só a branch `main`. Para o plano, crie um **segundo provider**, com a condição do evento `pull_request` e papéis de leitura.

> [!nao] O plano com poder de escrita
>
> O `terraform plan` executa código do pedido de mudança. Se a identidade puder escrever, quem abre um pedido pode mudar a produção **antes** da revisão.

> [!atencao] Erro logo depois de criar
>
> Um provider novo ou um papel novo leva alguns minutos para valer. Antes de desmontar tudo, espere cinco e rode de novo.

> [!dominio]
>
> Fixe as *actions* pelo **hash** do commit, e não pela tag: a tag pode ser movida por quem invadir aquele repositório, e a ação roda dentro do job que tem acesso à sua nuvem. O Dependabot atualiza os hashes para você.
