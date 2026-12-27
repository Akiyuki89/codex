> [!definicao]
>
> O **estado** é o arquivo em que o Terraform anota **quais recursos do Azure** correspondem ao seu código. No Azure, ele costuma morar em um **Blob**.

> [!analogia] Caderno do síndico
>
> O síndico anota *"a chave 7 é da casa da bomba"*. Sem o caderno, ele vê vinte chaves e não sabe de onde são. Com **dois cadernos**, um diz uma coisa e o outro, outra.

```animacao
caderno-do-sindico
```

A ideia geral está em [estado do Terraform](/conceitos/estado-do-terraform). Aqui, a parte do Azure.

## O ovo e a galinha

O Terraform precisa de um lugar para o estado **antes** de criar qualquer coisa. Crie esse lugar uma vez, pela CLI:

```bash
az group create --name rg-tfstate --location brazilsouth
az storage account create --name sttfstateloja --resource-group rg-tfstate \
  --sku Standard_ZRS --min-tls-version TLS1_2 \
  --allow-blob-public-access false --allow-shared-key-access false
az storage account blob-service-properties update --account-name sttfstateloja --resource-group rg-tfstate \
  --enable-versioning true --enable-delete-retention true --delete-retention-days 30
az storage container create --name estado --account-name sttfstateloja --auth-mode login
az lock create --name nao-apagar --lock-type CanNotDelete --resource-group rg-tfstate
```

As **versões** são o seu "desfazer". A **trava** evita que alguém apague o grupo.

## Apontar o Terraform

```hcl backend.tf
terraform {
  backend "azurerm" {
    resource_group_name  = "rg-tfstate"
    storage_account_name = "sttfstateloja"
    container_name       = "estado"
    key                  = "loja/prod.tfstate"
    use_azuread_auth     = true
  }
}
```

Quem aplica precisa de **Storage Blob Data Contributor** no contêiner. Ser dono da conta não basta.

## Quantos estados?

```arvore
estado/
├── plataforma/rede.tfstate # muda pouco
├── loja/prod.tfstate
└── loja/dev.tfstate
```

Um estado gigante deixa o `plan` lento e faz um erro no blog ameaçar o banco. Separe por **ambiente** e por **ritmo de mudança**.

> [!atencao] "Error acquiring the state lock"
>
> Alguém está aplicando, ou um pipeline morreu no meio. Veja **quem** está na mensagem. Só com a certeza de que ninguém aplica, use `terraform force-unlock` com o ID mostrado.

> [!nao] O estado tem segredos
>
> Senhas e chaves geradas ficam ali **em texto**. Quem lê o estado lê tudo. Restrinja o contêiner, prefira identidades e use valores **efêmeros** e argumentos `_wo`, que não são gravados.

## Trazer o que já existe

```hcl importar.tf
import {
  to = azurerm_resource_group.antigo
  id = "/subscriptions/00000000-0000-0000-0000-000000000000/resourceGroups/rg-antigo"
}

resource "azurerm_resource_group" "antigo" {
  name     = "rg-antigo"
  location = "brazilsouth"
}
```

Para dezenas de recursos, o **aztfexport**, da Microsoft, lê um grupo e gera o código e o estado.
