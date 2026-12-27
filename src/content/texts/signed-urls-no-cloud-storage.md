> [!definicao]
>
> Uma **signed URL** é um endereço com uma **assinatura** e um **prazo**. Quem o recebe pode fazer uma única coisa, como baixar ou enviar aquele arquivo, mesmo sem ter conta no Google.

> [!analogia] O vale-retirada
>
> A loja entrega um **vale**: "retirar **esta** encomenda, até as 18h". O depósito confere o carimbo e entrega, sem perguntar quem é. Se você perder o vale na rua, quem achar **retira no seu lugar**.

```animacao
vale-retirada
```

## Enviar direto do navegador

Sem o link, um vídeo de 500 MB passa pela sua API: ocupa memória, tempo e dinheiro. Com ele, a API só **assina**.

```ts assina.ts
import { randomUUID } from "node:crypto";
import { Storage } from "@google-cloud/storage";

const bucket = new Storage().bucket("loja-prod-fotos");

export async function linkDeEnvio(cliente: string) {
  // o nome é seu, e nunca o que o navegador mandou
  const nome = `entrada/${cliente}/${randomUUID()}.jpg`;

  const [url] = await bucket.file(nome).getSignedUrl({
    version: "v4",
    action: "write",
    expires: Date.now() + 10 * 60 * 1000,
    contentType: "image/jpeg",
    // o Google recusa o que passar de 5 MB
    extensionHeaders: { "x-goog-content-length-range": "0,5242880" },
  });

  return { nome, url };
}
```

No navegador, os cabeçalhos precisam ser **os mesmos** da assinatura:

```js envia.js
await fetch(url, {
  method: "PUT",
  headers: {
    "Content-Type": "image/jpeg",
    "x-goog-content-length-range": "0,5242880",
  },
  body: arquivo,
});
```

## O que precisa estar pronto

```hcl assinatura.tf
# a conta assina em nome dela mesma, sem arquivo de chave
resource "google_service_account_iam_member" "assina" {
  service_account_id = google_service_account.api.name
  role               = "roles/iam.serviceAccountTokenCreator"
  member             = google_service_account.api.member
}

resource "google_storage_bucket" "envios" {
  name                        = "loja-prod-envios"
  location                    = "southamerica-east1"
  uniform_bucket_level_access = true

  # o navegador só envia se o bucket aceitar a origem
  cors {
    origin          = ["https://loja.example"]
    method          = ["PUT"]
    response_header = ["Content-Type", "x-goog-content-length-range"]
    max_age_seconds = 3600
  }
}
```

| Erro | Causa |
| --- | --- |
| `SignatureDoesNotMatch` | Um cabeçalho ou o método é diferente do assinado |
| `ExpiredToken` | O prazo passou, ou o relógio do servidor está errado |
| Erro de CORS no navegador | Falta a origem ou o cabeçalho na regra do bucket |
| `Permission iam.serviceAccounts.signBlob denied` | Falta o papel de assinar |
| `AccessDenied` | A conta que assinou não tem permissão no objeto |

## Prazos

O máximo é de **7 dias**. Na prática: 10 minutos para enviar, uma hora para baixar.

> [!atencao] Não dá para cancelar um link
>
> Ele vale até vencer. Em emergência, as saídas são apagar o objeto ou tirar a permissão da conta que assinou, o que derruba **todos** os links dela. É mais um motivo para prazos curtos.

> [!nao] Confiar no arquivo que chegou
>
> O `contentType` é o que o navegador **disse**. Receba em um bucket ou prefixo de entrada, confira o conteúdo, passe por um antivírus, e só depois mova para onde os outros veem.

## Arquivos grandes

O envio **retomável** divide o arquivo em pedaços e continua de onde parou se a internet cair. Assine com `action: "resumable"`. A sessão vale por uma semana, e as bibliotecas do Google já usam esse modo por padrão nos arquivos maiores.

> [!dominio]
>
> Para um catálogo público de fotos, link assinado é ferramenta errada: cada endereço é diferente, e o cache não aproveita nada. Conteúdo público vai pela [Cloud CDN](/conceitos/cloud-cdn). Conteúdo restrito para muita gente usa os **cookies assinados** da própria CDN.
