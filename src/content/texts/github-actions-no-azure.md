> [!definicao]
>
> Publicar no Azure com **GitHub Actions** é um workflow que entra **sem senha** (OIDC), mostra o que vai mudar e só aplica depois da aprovação.

> [!analogia] Visitante com hora marcada
>
> O prédio não dá a chave ao entregador. Ele mostra o documento, a portaria confere *"esta empresa, neste horário"*, e o crachá **vence em uma hora**.

```animacao
plano-e-assinatura
```

## 1. A confiança

```hcl confianca.tf
resource "azurerm_user_assigned_identity" "gha" {
  for_each = toset(["plano", "aplicar"])

  name                = "id-gha-${each.key}"
  resource_group_name = azurerm_resource_group.loja.name
  location            = azurerm_resource_group.loja.location
}

resource "azurerm_federated_identity_credential" "plano" {
  name                      = "pull-request"
  user_assigned_identity_id = azurerm_user_assigned_identity.gha["plano"].id
  issuer                    = "https://token.actions.githubusercontent.com"
  audience                  = ["api://AzureADTokenExchange"]
  subject                   = "repo:loja/infra:pull_request"
}

resource "azurerm_federated_identity_credential" "aplicar" {
  name                      = "producao"
  user_assigned_identity_id = azurerm_user_assigned_identity.gha["aplicar"].id
  issuer                    = "https://token.actions.githubusercontent.com"
  audience                  = ["api://AzureADTokenExchange"]
  subject                   = "repo:loja/infra:environment:producao"
}

resource "azurerm_role_assignment" "plano_le" {
  scope                = azurerm_resource_group.loja.id
  role_definition_name = "Reader"
  principal_id         = azurerm_user_assigned_identity.gha["plano"].principal_id
}

resource "azurerm_role_assignment" "aplicar_muda" {
  scope                = azurerm_resource_group.loja.id
  role_definition_name = "Contributor"
  principal_id         = azurerm_user_assigned_identity.gha["aplicar"].principal_id
}
```

> [!atencao] O subject de repositórios novos é outro
>
> Repositórios criados depois de **15 de julho de 2026** usam um formato com **IDs imutáveis** no `subject`. Copie o valor exato da mensagem de erro `AADSTS700213` ou das configurações de OIDC do repositório.

## 2. O workflow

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
  id-token: write

concurrency:
  group: infra-${{ github.ref }}

env:
  ARM_USE_OIDC: "true"
  ARM_TENANT_ID: ${{ vars.AZURE_TENANT_ID }}
  ARM_SUBSCRIPTION_ID: ${{ vars.AZURE_SUBSCRIPTION_ID }}

defaults:
  run:
    working-directory: infra

jobs:
  plano:
    if: github.event_name == 'pull_request'
    runs-on: ubuntu-latest
    env:
      ARM_CLIENT_ID: ${{ vars.AZURE_CLIENT_ID_PLANO }}
    steps:
      - uses: actions/checkout@v7
      - uses: hashicorp/setup-terraform@v4
      - run: terraform init -input=false
      - run: terraform fmt -check -recursive
      - run: terraform validate
      - name: Mostrar o plano no resumo
        run: |
          terraform plan -input=false -lock=false -no-color | tee plano.txt
          { echo '```'; tail -c 60000 plano.txt; echo '```'; } >> "$GITHUB_STEP_SUMMARY"

  aplicar:
    if: github.event_name == 'push'
    runs-on: ubuntu-latest
    environment: producao # pede aprovação
    env:
      ARM_CLIENT_ID: ${{ vars.AZURE_CLIENT_ID_APLICAR }}
    steps:
      - uses: actions/checkout@v7
      - uses: hashicorp/setup-terraform@v4
      - run: terraform init -input=false
      - run: terraform plan -input=false -out=plano.bin
      - run: terraform apply -input=false plano.bin
```

O `-lock=false` no PR existe porque a identidade de leitura não pode gravar a trava. Ela também precisa do papel **Storage Blob Data Reader** no contêiner do estado.

Aqui, a aprovação vem **antes** do plano da `main`. Quem aprova confia no plano visto no PR. Se isso não basta, separe em dois jobs: um faz o plano e o guarda, o outro, com a aprovação, aplica **aquele arquivo**.

> [!nao] Plano público com segredo
>
> O arquivo do plano pode conter valores sensíveis, e o artefato de um repositório público é **de todos**. Em repositório público, não guarde o plano.

## 3. A aplicação

```yaml .github/workflows/app.yml
name: app
on:
  push:
    branches: [main]

permissions:
  contents: read
  id-token: write

jobs:
  publicar:
    runs-on: ubuntu-latest
    environment: producao
    steps:
      - uses: actions/checkout@v7
      - uses: azure/login@v3
        with:
          client-id: ${{ vars.AZURE_CLIENT_ID_APLICAR }}
          tenant-id: ${{ vars.AZURE_TENANT_ID }}
          subscription-id: ${{ vars.AZURE_SUBSCRIPTION_ID }}
      - name: Construir no ACR
        run: az acr build --registry acrlojaprod --image "loja/api:$GITHUB_SHA" .
      - name: Trocar a versão
        run: |
          az containerapp update --name ca-api --resource-group rg-loja-prod \
            --image "acrlojaprod.azurecr.io/loja/api:$GITHUB_SHA"
```

> [!sim] Descobrir mudança feita à mão
>
> Rode um `terraform plan -detailed-exitcode` toda madrugada. Saiu **2**? Alguém mexeu no portal. Abra uma tarefa antes que o próximo deploy desfaça.
