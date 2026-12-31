> [!definicao]
>
> O provider **`azurerm`** fala com o Azure. Ele precisa do seu **login**, da **assinatura** e de um bloco **`features`**, que existe mesmo vazio.

> [!analogia] A pasta suspensa
>
> No arquivo do escritório, nenhum papel fica solto: tudo vai em uma **pasta com etiqueta**. Quer jogar fora um projeto inteiro? Tira-se a pasta, e não folha por folha. No Azure, a pasta é o **grupo de recursos**.

```animacao
pasta-suspensa-terraform
```

## Entrar

```bash
az login
az account set --subscription "Loja Produção"
export ARM_SUBSCRIPTION_ID=$(az account show --query id -o tsv)
```

Sem a assinatura, o provider não planeja nada. Pode ir na variável, como acima, ou no bloco.

## Configurar

```hcl main.tf
terraform {
  required_providers {
    azurerm = {
      source  = "hashicorp/azurerm"
      version = "~> 5.0"
    }
  }
}

provider "azurerm" {
  features {
    resource_group {
      prevent_deletion_if_contains_resources = true
    }
  }
}

locals {
  etiquetas = {
    sistema    = "loja"
    ambiente   = "producao"
    criado-por = "terraform"
  }
}

resource "azurerm_resource_group" "loja" {
  name     = "rg-loja-producao"
  location = "brazilsouth"
  tags     = local.etiquetas
}
```

```text terraform validate
Success! The configuration is valid.
```

O bloco `features` ajusta **como o provider se comporta**. O exemplo impede apagar um grupo que ainda tem coisas dentro, criadas fora do Terraform.

## Nomes

O Azure tem o costume de começar o nome com o tipo:

| Recurso | Costume | Regra que atrapalha |
| --- | --- | --- |
| Grupo de recursos | `rg-loja-producao` | |
| Rede virtual | `vnet-loja` | |
| Conta de armazenamento | `stlojaproducao` | Só letras minúsculas e números, até 24, única **no mundo** |
| Cofre de chaves | `kv-loja-prd` | Até 24, único no mundo |

## Registrar os serviços

Como as [APIs do Google](/conceitos/provider-do-google-cloud-no-terraform), cada serviço do Azure precisa ser registrado na assinatura. O provider registra sozinho os mais comuns. Faltou algum?

```bash
az provider register --namespace Microsoft.App
```

O erro que pede isso é `MissingSubscriptionRegistration`.

## No robô

Sem senha: uma credencial federada no Entra ID aceita o crachá do GitHub, e o provider usa `use_oidc = true`. A ideia é a do [OIDC](/conceitos/oidc-para-o-terraform).

## Os outros dois providers

- **`azuread`** cuida de usuários, grupos e aplicativos do Entra ID.
- **`azapi`** acessa recursos novos, que o `azurerm` ainda não conhece.

> [!sim] Um grupo por sistema e ambiente
>
> Apagar o laboratório é apagar o grupo.

> [!nao] Trocar o `location` de um grupo existente
>
> O Terraform quer recriar o grupo, com **tudo** que há dentro. Leia o plano.

> [!atencao] A versão 5
>
> Muitos exemplos são da versão 3 ou 4. Se um argumento “não é esperado”, procure o nome novo no guia de atualização do provider.
