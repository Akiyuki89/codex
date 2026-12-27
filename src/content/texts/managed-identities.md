> [!definicao]
>
> Uma **managed identity** é uma identidade do Entra ID **grudada em um recurso** do Azure. O recurso prova quem é sem senha: o Azure cuida das credenciais e as troca sozinho.

> [!analogia] Funcionário conhecido
>
> Antes, o entregador carregava a **chave do depósito** no bolso, e podia perdê-la. Agora o porteiro **conhece o rosto** dele. Não há chave para copiar, vazar ou esquecer no ônibus.

```animacao
chave-no-bolso
```

## Os dois tipos

| | System-assigned | User-assigned |
| --- | --- | --- |
| Nasce | Com o recurso | Sozinha |
| Morre | Com o recurso | Quando você apagar |
| Compartilha | Não | Sim, vários recursos |
| Boa para | Uma VM única, algo simples | Aplicações, scale sets, ambientes por código |

> [!sim] Na dúvida, user-assigned
>
> Com ela, você cria a identidade e dá a permissão **antes** de o aplicativo existir. Com a system-assigned, o aplicativo nasce, tenta ler o cofre e falha, porque a permissão só pôde ser dada depois.

## Do começo ao fim: um app que lê o Blob

```hcl identidade.tf
resource "azurerm_user_assigned_identity" "app" {
  name                = "id-loja-app"
  resource_group_name = azurerm_resource_group.loja.name
  location            = azurerm_resource_group.loja.location
}

# quem pode, o quê e onde
resource "azurerm_role_assignment" "app_blob" {
  scope                = azurerm_storage_account.loja.id
  role_definition_name = "Storage Blob Data Reader"
  principal_id         = azurerm_user_assigned_identity.app.principal_id
  principal_type       = "ServicePrincipal"
}
```

No código, nenhuma senha:

```ts ler.ts
import { DefaultAzureCredential } from "@azure/identity";
import { BlobServiceClient } from "@azure/storage-blob";

const blobs = new BlobServiceClient(
  "https://stlojaprod01.blob.core.windows.net",
  new DefaultAzureCredential(),
);

const arquivo = blobs.getContainerClient("notas").getBlobClient("2026/12/nf-1.pdf");
const conteudo = await arquivo.downloadToBuffer();
console.log(conteudo.length);
```

> [!atencao] Com user-assigned, diga qual
>
> Um recurso pode ter várias identidades. Informe a variável de ambiente `AZURE_CLIENT_ID` com o **client ID** da identidade certa. Sem isso, o SDK procura a system-assigned e devolve um erro confuso.

## Como funciona por baixo

Dentro da VM ou do contêiner existe um endereço local que só responde a quem está **ali dentro**. O SDK pede um token, o Azure confere de qual recurso veio o pedido e entrega um token curto. Em uma VM, dá para ver:

```bash
curl -s -H "Metadata: true" \
  "http://169.254.169.254/metadata/identity/oauth2/token?api-version=2018-02-01&resource=https://storage.azure.com/"
```

> [!dominio]
>
> Esse endereço é o alvo clássico de **SSRF**: se o seu aplicativo busca qualquer URL que o usuário mandar, alguém pode pedir essa e receber o token. O cabeçalho `Metadata: true` dificulta, mas a defesa de verdade é validar URLs e dar **permissão mínima** à identidade.

> [!nao] Papel Owner "para funcionar logo"
>
> A identidade só precisa **ler um contêiner**? Dê isso. Se o aplicativo for invadido, o estrago tem exatamente o tamanho da permissão.
