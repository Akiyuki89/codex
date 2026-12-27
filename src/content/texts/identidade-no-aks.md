> [!definicao]
>
> O **Workload Identity** permite que um pod use uma [identidade gerenciada](/conceitos/managed-identities) do Azure, **sem senha** no código nem no cluster.

> [!analogia] Crachá de prestador
>
> O prestador mostra o crachá **da empresa dele** na portaria do prédio. A portaria já tem combinado: *"quem chega da empresa X, equipe Y, recebe o crachá azul"*. Ninguém trocou senha.

```animacao
cracha-de-prestador
```

## As três ligações

```hcl identidade-do-pod.tf
# 1. a identidade no Azure
resource "azurerm_user_assigned_identity" "pedidos" {
  name                = "id-pedidos"
  resource_group_name = azurerm_resource_group.loja.name
  location            = azurerm_resource_group.loja.location
}

# 2. a confiança: "aceite a conta pedidos, do namespace loja, deste cluster"
resource "azurerm_federated_identity_credential" "pedidos" {
  name                      = "aks-pedidos"
  user_assigned_identity_id = azurerm_user_assigned_identity.pedidos.id
  issuer                    = azurerm_kubernetes_cluster.loja.oidc_issuer_url
  subject                   = "system:serviceaccount:loja:pedidos"
  audience                  = ["api://AzureADTokenExchange"]
}

# o que ela pode fazer
resource "azurerm_role_assignment" "pedidos_segredos" {
  scope                = azurerm_key_vault.loja.id
  role_definition_name = "Key Vault Secrets User"
  principal_id         = azurerm_user_assigned_identity.pedidos.principal_id
}
```

```yaml conta-e-pod.yaml
# 3. a conta no cluster, apontando para a identidade
apiVersion: v1
kind: ServiceAccount
metadata:
  name: pedidos
  namespace: loja
  annotations:
    azure.workload.identity/client-id: 00000000-0000-0000-0000-000000000000
---
apiVersion: apps/v1
kind: Deployment
metadata:
  name: pedidos
  namespace: loja
spec:
  replicas: 3
  selector:
    matchLabels: { app: pedidos }
  template:
    metadata:
      labels:
        app: pedidos
        azure.workload.identity/use: "true" # sem isto, nada acontece
    spec:
      serviceAccountName: pedidos
      containers:
        - name: api
          image: acrlojaprod.azurecr.io/loja/pedidos:1.4.0
```

No código, nada de especial. O `DefaultAzureCredential` descobre sozinho:

```ts segredo.ts
import { DefaultAzureCredential } from "@azure/identity";
import { SecretClient } from "@azure/keyvault-secrets";

const cofre = new SecretClient("https://kv-loja-prod.vault.azure.net", new DefaultAzureCredential());
const chave = await cofre.getSecret("chave-do-parceiro");
```

## Não funcionou?

| Sintoma | Causa provável |
| --- | --- |
| `AADSTS70021` ou *no matching federated identity* | `subject` diferente: namespace ou nome errado |
| Pod sem a variável `AZURE_FEDERATED_TOKEN_FILE` | Faltou o **label** no pod |
| `403 Forbidden` | A identidade funcionou, falta o **papel** |
| Funciona depois de alguns minutos | A credencial federada leva um tempo para valer |

> [!sim] Segredo como arquivo
>
> Se a aplicação só sabe ler arquivo, o **Secrets Store CSI Driver** monta o segredo do Key Vault dentro do pod. Ligue com `key_vault_secrets_provider`.

> [!nao] Uma identidade para tudo
>
> Se todos os pods usam a mesma, o mais frágil deles abre o cofre de todos. Uma por aplicação.
