> [!definicao]
>
> Uma **shared access signature** (SAS) é um link com **permissão e prazo** escritos nele e assinados. Quem recebe acessa **aquele** arquivo, **daquele** jeito, até a hora marcada.

> [!analogia] Ingresso com hora marcada
>
> Vale para **uma sessão**, em **um assento**, hoje às 20h. Não abre o camarim e amanhã não serve. Mas quem estiver com ele **entra**, mesmo que tenha achado no chão.

```animacao
ingresso-com-hora
```

## Os três tipos

| Tipo | Assinada por | Use? |
| --- | --- | --- |
| **User delegation** | Uma identidade do Entra ID | **Sim** |
| Service | A chave da conta | Evite |
| Account | A chave da conta, e abre vários serviços | Não |

## Criar uma para upload

```ts link-de-upload.ts
import { randomUUID } from "node:crypto";
import { DefaultAzureCredential } from "@azure/identity";
import { BlobSASPermissions, BlobServiceClient, SASProtocol, generateBlobSASQueryParameters } from "@azure/storage-blob";

const CONTA = "stlojaarquivos01";
const servico = new BlobServiceClient(`https://${CONTA}.blob.core.windows.net`, new DefaultAzureCredential());

export async function linkDeUpload(clienteId: string) {
  const inicio = new Date(Date.now() - 5 * 60_000); // relógios nunca estão iguais
  const fim = new Date(Date.now() + 10 * 60_000);
  const chave = await servico.getUserDelegationKey(inicio, fim);

  // o nome é escolhido por nós, nunca pelo cliente
  const nome = `${clienteId}/${randomUUID()}`;
  const sas = generateBlobSASQueryParameters(
    {
      containerName: "uploads",
      blobName: nome,
      permissions: BlobSASPermissions.parse("cw"), // criar e escrever; não lê nem apaga
      protocol: SASProtocol.Https,
      startsOn: inicio,
      expiresOn: fim,
    },
    chave,
    CONTA,
  );
  return { nome, url: `https://${CONTA}.blob.core.windows.net/uploads/${nome}?${sas}` };
}
```

No navegador:

```js enviar.js
await fetch(url, {
  method: "PUT",
  headers: { "x-ms-blob-type": "BlockBlob", "Content-Type": arquivo.type },
  body: arquivo,
});
```

A identidade precisa do papel **Storage Blob Delegator** na conta, além de um papel de dados. O domínio do site precisa estar liberado no **CORS** da conta.

## Deu 403?

| Causa | Como perceber |
| --- | --- |
| Venceu, ou ainda não começou | Campos `se` e `st` no endereço |
| Permissão errada | `sp=r` e você tentou gravar |
| Faltou o papel **Delegator** | O erro aparece ao **criar** o link |
| O endereço foi alterado | *Signature did not match* |

> [!atencao] Como cancelar um link
>
> Uma SAS por identidade não tem botão de cancelar. Você **revoga as chaves de delegação** da conta, e **todas** as SAS desse tipo morrem juntas. Por isso o prazo curto importa tanto.

> [!nao] Contêiner público "só para as imagens do site"
>
> Público é público: robôs procuram contêineres abertos o dia todo. Ponha o [Front Door](/conceitos/azure-front-door) na frente, com a origem fechada, e as imagens saem mais rápido também.
