> [!definicao]
>
> O backend **`gcs`** guarda o estado no Google Cloud Storage. O **`azurerm`**, no Azure Blob Storage. A ideia é a mesma do [S3](/conceitos/backend-s3-do-terraform); mudam os nomes dos campos.

> [!analogia] Três bancos, a mesma poupança
>
> O formulário de cada banco é diferente: um pede “agência”, outro pede “filial”. O dinheiro guardado é o mesmo, e todos têm **cofre com fechadura**.

```animacao
tres-bancos-poupanca-terraform
```

## Google Cloud

```bash
gcloud storage buckets create gs://ipe-terraform-estado \
  --location=southamerica-east1 --uniform-bucket-level-access
gcloud storage buckets update gs://ipe-terraform-estado --versioning
```

```hcl backend.tf
terraform {
  backend "gcs" {
    bucket = "ipe-terraform-estado"
    prefix = "producao/site"
  }
}
```

O arquivo fica em `producao/site/default.tfstate`. No seu computador, o acesso vem de `gcloud auth application-default login`.

## Azure

```bash
az group create -n rg-terraform -l brazilsouth
az storage account create -n ipeterraform -g rg-terraform --sku Standard_LRS \
  --allow-blob-public-access false
az storage container create -n estado --account-name ipeterraform --auth-mode login
az storage account blob-service-properties update --account-name ipeterraform \
  -g rg-terraform --enable-versioning true
```

```hcl backend.tf (Azure)
terraform {
  backend "azurerm" {
    resource_group_name  = "rg-terraform"
    storage_account_name = "ipeterraform"
    container_name       = "estado"
    key                  = "producao/site.tfstate"
    use_azuread_auth     = true
  }
}
```

`use_azuread_auth` usa o seu login (`az login`) no lugar da chave da conta. Quem usa precisa do papel **Storage Blob Data Contributor**.

## Lado a lado

| | S3 | GCS | Azure |
| --- | --- | --- | --- |
| Onde | `bucket` | `bucket` | conta e contêiner |
| Caminho | `key` | `prefix` | `key` |
| Trava | `use_lockfile = true` | Automática | Automática, por *lease* |
| Versões | Ligar no bucket | Ligar no bucket | Ligar na conta |
| Login | AWS CLI ou papel | gcloud | az |

Os comandos desta página não foram executados: eles pedem uma conta real. As trilhas de [Google Cloud](/conceitos/terraform-state-no-gcp) e [Azure](/conceitos/terraform-state-no-azure) têm um passo a passo mais longo.

> [!sim] Guarde o estado na mesma nuvem que ele descreve
>
> Um login só, uma conta só para proteger.

> [!nao] Chave de acesso da conta dentro do `backend`
>
> Ela abre **tudo** que há na conta de armazenamento, e fica gravada na pasta `.terraform`.

> [!atencao] Trava presa no Azure
>
> A trava é um *lease* no arquivo. Se um `apply` morreu e ela ficou, `terraform force-unlock` costuma bastar. No portal, a opção se chama “Interromper concessão”.
