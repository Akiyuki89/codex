> [!definicao]
>
> O **backend** é o lugar onde o Terraform guarda o estado. O padrão é **local**, um arquivo na pasta. O **remoto** guarda em um serviço, como um bucket.

> [!analogia] A lista de compras da casa
>
> Se a lista fica **no seu bolso**, sua irmã compra leite também, e sobra leite. Colada **na porta da geladeira**, todo mundo lê a mesma, e quem está escrevendo segura a caneta.

```animacao
lista-na-geladeira-terraform
```

## Os problemas do local

- Só existe no seu computador. Molhou, perdeu.
- O colega não tem, e para ele nada foi criado.
- Dois aplicam ao mesmo tempo, cada um com o seu.

## O remoto

```ramos
Onde guardar?
Uso AWS -> Bucket no S3
Uso Google Cloud -> Bucket no Cloud Storage
Uso Azure -> Conta de armazenamento
Uso GitLab -> O próprio GitLab
Quero pronto, com histórico e tela -> HCP Terraform
```

O que um bom backend oferece:

| | Por quê |
| --- | --- |
| **Trava** | Um por vez |
| **Versões** | Voltar ao arquivo de ontem |
| **Criptografia** | O arquivo tem segredos |
| **Controle de acesso** | Nem todo mundo deve ler |

## Mudar de casa

O projeto começou local:

```hcl main.tf
resource "random_pet" "servidor" {}
```

Agora ganha um bloco `backend`:

```hcl backend.tf
terraform {
  backend "s3" {
    bucket       = "ipe-estado"
    key          = "site/terraform.tfstate"
    region       = "sa-east-1"
    use_lockfile = true
  }
}
```

```bash
terraform init -migrate-state
```

```text saída
Initializing the backend...
Do you want to copy existing state to the new backend?
  Pre-existing state was found while migrating the previous "local" backend to the
  newly configured "s3" backend. No existing state was found in the newly
  configured "s3" backend. Do you want to copy this state to the new "s3"
  backend? Enter "yes" to copy and "no" to start with an empty state.
  Enter a value: 
  ...
random_pet.servidor
```

O estado foi levado, e o recurso continua lá. Confira com um plano: ele deve dizer que nada muda.

```text terraform plan
No changes. Your infrastructure matches the configuration.
```

## Atenção ao arquivo que ficou

O `terraform.tfstate` antigo continua na pasta, vazio, e às vezes há um `.backup` com o conteúdo. Depois de conferir o remoto, apague os dois.

> [!sim] Configure o remoto no primeiro dia
>
> Migrar depois funciona, mas o primeiro dia não tem nada para perder.

> [!nao] Guardar o estado no Git
>
> Não há trava, os segredos ficam no histórico para sempre, e um `git merge` pode estragar o arquivo.

> [!atencao] O bloco não aceita variáveis
>
> `bucket = var.bucket` dá erro: o backend é lido antes de tudo. Para mudar por ambiente, use `terraform init -backend-config=producao.hcl`.
