> [!definicao]
>
> O **Azure Blob Storage** guarda **arquivos** (*blobs*) de qualquer tipo e tamanho, acessíveis por HTTPS, sem você cuidar de disco.

> [!analogia] Guarda-volumes
>
> Você entrega a mala e recebe uma **etiqueta**. Para pegar de volta, mostra a etiqueta. Não importa em qual prateleira ela está nem quantas malas existem.

```animacao
guarda-volumes
```

## Como se organiza

```arvore
stlojaarquivos01/ # a conta
├── produtos/ # contêiner
│   ├── 42/capa.jpg # o nome é "42/capa.jpg", com a barra
│   └── 42/verso.jpg
└── notas/
    └── 2026/12/nf-991.pdf
```

A "pasta" `42/` é só o começo do nome. Por isso, renomear uma pasta com um milhão de arquivos é copiar um milhão de arquivos. Se você precisa de pastas **reais**, veja o [Data Lake](/conceitos/azure-data-lake-storage).

## Os três tipos

| Tipo | Para |
| --- | --- |
| **Block blob** | Quase tudo: fotos, vídeos, documentos |
| **Append blob** | Só acrescentar no fim, como um log |
| **Page blob** | Discos virtuais |

## Enviar e ler

```ts arquivos.ts
import { createReadStream } from "node:fs";
import { DefaultAzureCredential } from "@azure/identity";
import { BlobServiceClient, RestError } from "@azure/storage-blob";

const servico = new BlobServiceClient(
  "https://stlojaarquivos01.blob.core.windows.net",
  new DefaultAzureCredential(),
);
const produtos = servico.getContainerClient("produtos");

export async function enviarCapa(id: string, caminho: string) {
  const blob = produtos.getBlockBlobClient(`${id}/capa.jpg`);
  try {
    await blob.uploadStream(createReadStream(caminho), 4 * 1024 * 1024, 5, {
      blobHTTPHeaders: {
        blobContentType: "image/jpeg", // sem isto, o navegador baixa em vez de mostrar
        blobCacheControl: "public, max-age=31536000, immutable",
      },
      conditions: { ifNoneMatch: "*" }, // falha se já existir
    });
  } catch (erro) {
    if (erro instanceof RestError && erro.statusCode === 409) return "já existia";
    throw erro;
  }
  return blob.url;
}
```

`uploadStream` envia em **pedaços de 4 MB, cinco por vez**, sem carregar o arquivo inteiro na memória.

## Dois editando ao mesmo tempo

Cada versão de um blob tem um **ETag**, uma impressão digital. Grave dizendo *"só se ainda for esta"* (`ifMatch`). Se alguém mexeu antes, você recebe `412` e lê de novo. É assim que ninguém apaga o trabalho do outro.

## O upload não passa pelo seu servidor

```fluxo
Navegador pede permissão à sua API
API confere o usuário e devolve um endereço que vale 10 minutos
Navegador envia direto ao Blob
Event Grid avisa que o arquivo chegou
```

O endereço temporário é uma [SAS](/conceitos/acesso-ao-blob-com-sas), e o aviso vem do [Event Grid](/conceitos/azure-event-grid). Um vídeo de 2 GB não ocupa a sua API nem por um segundo.

> [!atencao] Confiar no arquivo que chegou
>
> O cliente diz que é `foto.jpg`, mas o conteúdo pode ser outro. Confira o **conteúdo** depois do envio, limite o tamanho e procure vírus. O [Defender for Storage](/conceitos/defender-for-cloud) examina cada arquivo que chega.
