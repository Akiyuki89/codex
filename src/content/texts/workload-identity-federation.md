> [!definicao]
>
> A **workload identity federation** faz o Entra ID **confiar no documento emitido por outro lugar**. Um programa fora do Azure troca o token que já tem por um token do Azure, **sem senha guardada**.

> [!analogia] Passaporte de outro país
>
> O Brasil não emite o seu passaporte francês, mas **confia** na França. Na fronteira, o agente confere o emissor, o nome e a validade, e entrega um **visto curto**. Ninguém precisou de um segundo passaporte.

```animacao
passaporte-e-visto
```

## A troca

```fluxo
O GitHub emite um token para o job
O job apresenta o token ao Entra ID
O Entra ID confere emissor e dono
Devolve um token do Azure de 1 hora
```

## As três coisas que precisam bater

| Campo | Pergunta | Exemplo do GitHub |
| --- | --- | --- |
| `issuer` | Quem emitiu? | `https://token.actions.githubusercontent.com` |
| `subject` | Para quem? | `repo:loja/site:environment:producao` |
| `audience` | Para usar onde? | `api://AzureADTokenExchange` |

## Configurar

```hcl federacao.tf
resource "azurerm_user_assigned_identity" "deploy" {
  name                = "id-deploy-loja"
  resource_group_name = azurerm_resource_group.loja.name
  location            = azurerm_resource_group.loja.location
}

resource "azurerm_federated_identity_credential" "github" {
  name                      = "github-producao"
  user_assigned_identity_id = azurerm_user_assigned_identity.deploy.id
  issuer                    = "https://token.actions.githubusercontent.com"
  audience                  = ["api://AzureADTokenExchange"]
  subject                   = var.github_subject
}

variable "github_subject" {
  type        = string
  description = "O subject exato do token, copiado do repositório."
}

resource "azurerm_role_assignment" "deploy" {
  scope                = azurerm_resource_group.loja.id
  role_definition_name = "Contributor"
  principal_id         = azurerm_user_assigned_identity.deploy.principal_id
  principal_type       = "ServicePrincipal"
}
```

> [!atencao] O subject do GitHub mudou
>
> Repositórios criados, renomeados ou transferidos depois de **15 de julho de 2026** usam um subject com **IDs numéricos**, no formato `repo:DONO@ID/REPO@ID:...`. Copiar um exemplo antigo da internet resulta em `AADSTS70021: No matching federated identity record found`. Veja [como descobrir o valor exato](/conceitos/oidc-no-github-actions).

> [!nao] Confiar no repositório inteiro
>
> Prenda o subject a um **environment** com aprovação, como `producao`. Se qualquer branch serve, qualquer pessoa que abre uma branch publica em produção.

## Onde mais usar

- **AKS e outros Kubernetes:** o pod usa a service account para virar uma identidade do Azure. É o [Workload Identity](/conceitos/identidade-no-aks).
- **Azure DevOps, GitLab, AWS e Google Cloud:** a mesma troca, com outro emissor.

> [!dominio]
>
> Limite: **20 credenciais federadas** por identidade. Com muitos repositórios, crie uma identidade por sistema em vez de empilhar tudo em uma. A permissão fica menor, e o limite deixa de ser assunto.
