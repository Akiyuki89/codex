> [!definicao]
>
> A **Azure CLI** (`az`) é o Azure no terminal. Por baixo, Portal, CLI, PowerShell, SDKs e Terraform fazem a mesma coisa: chamam a API do **Azure Resource Manager**.

> [!analogia] Vários garçons, uma cozinha
>
> Você pode pedir no balcão, pelo aplicativo ou pelo garçom. O pedido chega **à mesma cozinha**, com as mesmas regras. Se a cozinha não faz, trocar de garçom não adianta.

```animacao
varios-garcons
```

## Qual usar

| Ferramenta | Boa para |
| --- | --- |
| **Portal** | Aprender, investigar, olhar gráficos |
| **Azure CLI** | Consultas rápidas e scripts em Bash |
| **Azure PowerShell** | Times de Windows e scripts com objetos |
| **SDK** (JS, Python, .NET, Java, Go) | O seu programa mexendo no Azure |
| **Terraform ou Bicep** | **Criar infraestrutura de verdade**, com revisão e histórico |

## Entrar e conferir onde está

```bash
az login                              # abre o navegador
az account show --output table        # quem sou e em qual assinatura
az account list --output table        # todas as assinaturas
az account set --subscription "Loja - Desenvolvimento"
```

> [!atencao] O erro mais caro do terminal
>
> Rodar em **produção** um comando pensado para **teste**. Antes de criar ou apagar, rode `az account show`. Em scripts, passe `--subscription` de forma explícita.

## O endereço de um recurso

Todo recurso tem um **Resource ID**. Ele é longo porque é um endereço completo:

```text
/subscriptions/0000-1111/resourceGroups/rg-loja-prod/providers/Microsoft.Storage/storageAccounts/stloja
 └── assinatura ───────┘ └── resource group ───────┘ └── provedor ───────┘ └─ tipo ─────┘ └ nome ┘
```

Você vai colar esse endereço em permissões, alertas e no Terraform. Para pegar um:

```bash
az storage account show --name stloja --resource-group rg-loja-prod --query id --output tsv
```

## Filtrar a resposta

`--query` escolhe **o que** aparece. `--output` escolhe **como**.

```bash
# só o nome e a região das VMs, em tabela
az vm list --query "[].{nome:name, regiao:location}" --output table

# só as VMs de produção
az vm list --query "[?tags.ambiente=='prod'].name" --output tsv
```

`tsv` é o formato certo para guardar em variável, porque vem sem aspas:

```bash
ID=$(az group show --name rg-loja-prod --query id --output tsv)
```

## Pelo código

O SDK usa a mesma identidade da CLI. `DefaultAzureCredential` tenta várias fontes em ordem: na sua máquina, usa o `az login`; no Azure, usa a identidade gerenciada. **O código não muda.**

```ts listar.ts
import { DefaultAzureCredential } from "@azure/identity";
import { ResourceManagementClient } from "@azure/arm-resources";

const cliente = new ResourceManagementClient(
  new DefaultAzureCredential(),
  process.env.AZURE_SUBSCRIPTION_ID!,
);

for await (const grupo of cliente.resourceGroups.list()) {
  console.log(grupo.name, grupo.location);
}
```

> [!dominio]
>
> Quando um recurso é novo demais para a CLI, `az rest` chama a API direto, já autenticado. E `--debug` mostra a chamada HTTP que qualquer comando faz: é o melhor jeito de entender o que acontece por baixo.
