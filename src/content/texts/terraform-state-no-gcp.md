> [!definicao]
>
> O **state** é o arquivo em que o Terraform anota o que já criou e com qual identificador. Em equipe, ele mora em um **bucket do Cloud Storage**, onde todos leem e só um grava de cada vez.

> [!analogia] A planta da obra no escritório
>
> Se cada pedreiro tem uma cópia da **planta** no bolso, cada um constrói uma parede. A planta fica **em um lugar só**. Quem vai mexer **pega a chave** da gaveta, e os outros esperam. E há fotos das versões anteriores.

```animacao
chave-da-gaveta
```

## O bucket, feito uma vez

```hcl state/bucket.tf
resource "google_storage_bucket" "state" {
  name                        = "loja-terraform-state"
  location                    = "southamerica-east1"
  uniform_bucket_level_access = true
  public_access_prevention    = "enforced"

  versioning {
    enabled = true # a volta, se o state estragar
  }

  lifecycle_rule {
    condition {
      num_newer_versions = 30
    }
    action {
      type = "Delete"
    }
  }

  lifecycle {
    prevent_destroy = true
  }
}
```

Ele mora em um projeto **separado**, com poucos donos.

```hcl backend.tf
terraform {
  backend "gcs" {
    bucket = "loja-terraform-state"
    prefix = "producao/rede"

    # usa a permissão desta conta, e não a sua
    impersonate_service_account = "terraform@loja-ferramentas.iam.gserviceaccount.com"
  }
}
```

## Dividir

Um state só para tudo faz cada `plan` demorar dez minutos, e um erro alcança a empresa inteira. Divida pelo que muda **junto**:

```arvore
loja-terraform-state/
├── organizacao/   # pastas, políticas: muda uma vez por mês
├── producao/
│   ├── rede/      # muda pouco
│   ├── dados/     # muda pouco, e é o mais perigoso
│   └── api/       # muda toda semana
└── teste/
```

Um lê o resultado do outro com uma consulta ao próprio Google, que é mais segura do que ler o state alheio:

```hcl consulta.tf
data "google_compute_subnetwork" "app" {
  name    = "loja-app"
  region  = "southamerica-east1"
  project = "loja-rede"
}
```

## Trazer o que já existe

```hcl importa.tf
import {
  to = google_storage_bucket.fotos
  id = "loja-prod-fotos"
}
```

```bash
# escreve o código do recurso para você revisar
terraform plan -generate-config-out=gerado.tf
```

O plano precisa terminar em `0 to add, 0 to change, 0 to destroy`. Se mostrar alguma mudança, ajuste o código, e não o recurso.

## Quando trava

`Error acquiring the state lock` quer dizer que alguém está aplicando, ou que um `apply` morreu no meio. A mensagem diz **quem** e **quando**. Fale com a pessoa. Só então:

```bash
terraform force-unlock 1735228800123456
```

> [!atencao] Voltar uma versão do state
>
> O bucket guarda as antigas, e restaurar uma faz o Terraform **esquecer** o que foi criado depois. Rode um `plan` com calma antes de qualquer `apply`: ele pode querer criar tudo de novo.

> [!nao] Senha no state
>
> Uma `google_sql_user` com `password` grava a senha em texto puro no arquivo. Prefira o login do IAM ou campos que terminam em `_wo`, que não são gravados. E restrinja quem lê o bucket: ler o state é quase ler o cofre.

> [!dominio]
>
> Alguém vai mudar algo no painel, em uma emergência. Rode um `terraform plan` **agendado**, toda manhã, e avise se houver diferença. Descobrir o desvio no dia seguinte é uma conversa. Descobrir em três meses, no meio de outra mudança, é um incidente.
