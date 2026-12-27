> [!definicao]
>
> O **Bicep** é a linguagem da Microsoft para descrever infraestrutura do Azure. Você escreve **o que quer**, e o Azure cria ou ajusta até ficar igual.

> [!analogia] Planta e obra
>
> O **ARM template** é a planta com todas as cotas, em JSON, ilegível. O **Bicep** é a mesma planta, desenhada para **pessoas**. O pedreiro (*Resource Manager*) recebe a primeira, gerada a partir da segunda.

```animacao
planta-legivel
```

## Um arquivo completo

```bicep main.bicep
targetScope = 'resourceGroup'

@description('Ambiente: define nomes e tamanhos')
@allowed(['dev', 'prod'])
param ambiente string

param local string = resourceGroup().location

var sufixo = uniqueString(resourceGroup().id) // sempre o mesmo para este grupo
var copias = ambiente == 'prod' ? 'Standard_ZRS' : 'Standard_LRS'

resource conta 'Microsoft.Storage/storageAccounts@2024-01-01' = {
  name: 'stloja${ambiente}${take(sufixo, 8)}'
  location: local
  kind: 'StorageV2'
  sku: {
    name: copias
  }
  properties: {
    minimumTlsVersion: 'TLS1_2'
    allowSharedKeyAccess: false
    allowBlobPublicAccess: false
  }
}

resource blobs 'Microsoft.Storage/storageAccounts/blobServices@2024-01-01' = {
  parent: conta
  name: 'default'
}

resource uploads 'Microsoft.Storage/storageAccounts/blobServices/containers@2024-01-01' = {
  parent: blobs
  name: 'uploads'
}

output endereco string = conta.properties.primaryEndpoints.blob
```

Ninguém escreveu *"crie a conta antes do contêiner"*. O `parent` já diz isso, e o Bicep descobre a **ordem**.

```bicep prod.bicepparam
using './main.bicep'

param ambiente = 'prod'
```

```bash
az deployment group create --resource-group rg-loja-prod --parameters prod.bicepparam
```

## As ideias, comparadas ao Terraform

| Ideia | Bicep | Terraform |
| --- | --- | --- |
| Entrada | `param` | `variable` |
| Valor calculado | `var` | `locals` |
| Usar algo que já existe | `existing` | `data` |
| Repetir | `[for x in lista: {...}]` | `for_each` |
| Só se | `= if (condicao) {...}` | `count` |
| Ver antes | `what-if` | `plan` |
| Estado | **Não tem** | Um arquivo para guardar bem |

## Módulos

```bicep app.bicep
param local string = resourceGroup().location

resource cofre 'Microsoft.KeyVault/vaults@2024-11-01' existing = {
  name: 'kv-loja-prod'
}

resource identidades 'Microsoft.ManagedIdentity/userAssignedIdentities@2024-11-30' = [
  for nome in ['pedidos', 'estoque']: {
    name: 'id-${nome}'
    location: local
  }
]

var leitorDeSegredos = subscriptionResourceId('Microsoft.Authorization/roleDefinitions', '4633458b-17de-408a-b874-0445c86b69e6')

resource acesso 'Microsoft.Authorization/roleAssignments@2022-04-01' = [
  for (nome, i) in ['pedidos', 'estoque']: {
    scope: cofre
    name: guid(cofre.id, nome, leitorDeSegredos)
    properties: {
      roleDefinitionId: leitorDeSegredos
      principalId: identidades[i].properties.principalId
      principalType: 'ServicePrincipal'
    }
  }
]
```

Antes de escrever um módulo, veja os **Azure Verified Modules**: a Microsoft mantém módulos prontos e testados, para Bicep **e** para Terraform.

> [!atencao] Apagar do arquivo não apaga do Azure
>
> No modo comum (*incremental*), um recurso que some do `.bicep` **continua existindo**, e cobrando. Quem resolve isso são os [deployment stacks](/conceitos/deployment-stacks-e-what-if).

## Bicep ou Terraform?

```ramos
O que descreve o seu caso?
Só Azure, e quero o mínimo de peças -> Bicep
Azure mais Cloudflare, GitHub ou outra nuvem -> Terraform
O time já domina um deles -> Esse
```

Ter **um** é muito mais importante que ter o melhor.
