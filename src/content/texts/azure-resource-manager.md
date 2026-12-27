> [!definicao]
>
> O **Azure Resource Manager** (ARM) é a API que recebe **todos** os pedidos de criar, mudar e apagar recursos, venham de onde vierem.

> [!analogia] A recepção do cartório
>
> Não importa se você veio de carro ou a pé: todo pedido passa pelo **mesmo balcão**. O atendente confere seu documento, vê se você pode pedir aquilo, checa se há uma regra que proíba, e só então manda para o **setor especializado**.

```animacao
balcao-do-cartorio
```

## O caminho de um pedido

```fluxo
Quem é você? (Entra ID)
Pode fazer isso? (RBAC)
Alguma política proíbe? (Azure Policy)
Há um cadeado? (lock)
Entrega ao provedor
```

Quando um `apply` falha, saber **em qual parada** ele parou resolve metade do problema:

| Erro | Parada |
| --- | --- |
| `AuthorizationFailed` | Falta permissão (RBAC) |
| `RequestDisallowedByPolicy` | Uma política barrou |
| `ScopeLocked` | Há um cadeado |
| `MissingSubscriptionRegistration` | O provedor não está registrado |

## Provedores

Cada família de serviços tem um **resource provider**:

| Provedor | Cuida de |
| --- | --- |
| `Microsoft.Compute` | VMs, discos, scale sets |
| `Microsoft.Network` | VNets, balanceadores, DNS |
| `Microsoft.Storage` | Contas de armazenamento |
| `Microsoft.ContainerService` | AKS |
| `Microsoft.App` | Container Apps |
| `Microsoft.DBforPostgreSQL` | PostgreSQL |

```bash
# registrado?
az provider show --namespace Microsoft.App --query registrationState --output tsv

# registrar (uma vez por assinatura; leva alguns minutos)
az provider register --namespace Microsoft.App --wait
```

## Plano de controle e plano de dados

Este conceito explica muita confusão com permissão:

| | Plano de controle | Plano de dados |
| --- | --- | --- |
| Mexe em | O **recurso** | O **conteúdo** |
| Endereço | `management.azure.com` | `stloja.blob.core.windows.net` |
| Exemplo | Criar a conta de armazenamento | Ler um arquivo dentro dela |
| Papel típico | Contributor | Storage Blob Data Reader |

> [!sim] "Sou Owner e recebi 403"
>
> Acontece com todo mundo. **Owner** manda no recurso, mas **não lê os dados** quando o acesso é por Entra ID. Falta um papel de **dados**, como *Storage Blob Data Contributor* ou *Key Vault Secrets User*.

> [!dominio]
>
> Bicep e Terraform chegam ao mesmo lugar por caminhos diferentes. O **Bicep** manda o pacote inteiro, e o ARM resolve a ordem. O **Terraform** faz uma chamada por recurso e guarda o resultado no próprio estado. Por isso só ele precisa de um arquivo de estado.
