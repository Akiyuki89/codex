> [!definicao]
>
> O **Cloud Storage** guarda **objetos**: arquivos de qualquer tipo, até 5 TiB cada. Eles ficam em **buckets** e são acessados por HTTPS, e não montados como um disco.

> [!analogia] O guarda-volumes do aeroporto
>
> Você entrega a mala e recebe uma **etiqueta**. Não importa em qual prateleira ela ficou. Para mudar algo dentro, você **retira, troca e entrega de novo**. E cabem malas sem fim.

```animacao
guarda-volumes-gcp
```

## Pastas não existem

O objeto `notas/2026/12/8412.pdf` tem esse **nome inteiro**, com as barras. O painel desenha pastas para ajudar. Por isso "renomear uma pasta" com um milhão de arquivos é copiar um milhão de objetos.

Quem precisa de pastas de verdade, como em análise de dados, liga o **namespace hierárquico** na criação do bucket.

## Onde ele mora

| Local | Exemplo | Quando |
| --- | --- | --- |
| **Região** | `southamerica-east1` | O padrão: perto da aplicação, mais barato |
| **Dupla região** | Duas que você escolhe, no mesmo continente | Aguentar a perda de uma |
| **Multirregião** | `US`, `EU`, `ASIA` | Conteúdo lido de um continente todo |
| **Zona** | Classe Rapid | Treino de IA: o mais rápido, em uma zona só |

> [!atencao] O local não muda
>
> Para trocar, cria-se outro bucket e copia-se tudo. E o Brasil não faz parte de nenhuma multirregião: `US` guarda os dados nos Estados Unidos, o que pode importar para o seu contrato.

## Um bucket seguro

```hcl bucket.tf
resource "google_storage_bucket" "fotos" {
  name     = "loja-prod-fotos" # único no mundo
  location = "southamerica-east1"

  # permissões só pelo IAM, sem regra solta por arquivo
  uniform_bucket_level_access = true
  # ninguém consegue abrir para o mundo, nem por engano
  public_access_prevention = "enforced"

  versioning {
    enabled = true
  }

  soft_delete_policy {
    retention_duration_seconds = 1209600 # 14 dias
  }

  labels = {
    ambiente = "producao"
    sistema  = "loja"
  }
}

resource "google_storage_bucket_iam_member" "api_grava" {
  bucket = google_storage_bucket.fotos.name
  role   = "roles/storage.objectUser"
  member = google_service_account.api.member
}
```

| Papel | Pode |
| --- | --- |
| `storage.objectViewer` | Ler e listar |
| `storage.objectCreator` | Só criar, sem ler |
| `storage.objectUser` | Ler, criar, substituir e apagar |
| `storage.admin` | Tudo, até apagar o bucket |

## No dia a dia

```bash
gcloud storage cp foto.jpg gs://loja-prod-fotos/produtos/
gcloud storage ls --long gs://loja-prod-fotos/produtos/
gcloud storage rsync ./site gs://loja-prod-estaticos --recursive
gcloud storage du gs://loja-prod-fotos --summarize --readable-sizes
```

O `gsutil`, de muitos tutoriais, é a ferramenta anterior. O `gcloud storage` faz o mesmo, mais rápido.

```ts grava.ts
import { Storage } from "@google-cloud/storage";

const bucket = new Storage().bucket("loja-prod-fotos");

await bucket.file("produtos/8412.jpg").save(Buffer.from("..."), {
  contentType: "image/jpeg",
  metadata: { cacheControl: "public, max-age=86400" },
  // 0 = só grava se ainda não existir
  preconditionOpts: { ifGenerationMatch: 0 },
});
```

> [!sim] Use a precondição
>
> Dois processos gravam o mesmo objeto, e o último apaga o trabalho do primeiro, em silêncio. Com `ifGenerationMatch`, o segundo recebe um erro **412** e sabe que chegou tarde.

> [!nao] allUsers no bucket para "resolver o 403"
>
> É assim que aparecem notícias de dados vazados. Arquivo público de site sai pela [CDN](/conceitos/cloud-cdn). Arquivo de um cliente sai por [link assinado](/conceitos/signed-urls-no-cloud-storage).

> [!dominio]
>
> A leitura logo depois de gravar devolve sempre a versão **nova**, e a listagem também: a consistência é forte. O que atrasa é o **cache**. Um objeto público sem `Cache-Control` pode ficar uma hora na versão antiga em algum lugar do caminho.
