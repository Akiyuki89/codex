> [!definicao]
>
> O **Cloud KMS** guarda **chaves de criptografia** e faz operações com elas. Você nunca vê a chave: manda o dado, e recebe o dado cifrado.

> [!analogia] O carimbo do cartório
>
> O carimbo **não sai** do cartório. Você leva o papel, eles carimbam e devolvem. Assim, ninguém copia o carimbo. Eles anotam **quem** pediu e **quando**. E, no dia em que o carimbo for destruído, nenhum documento novo é validado.

```animacao
carimbo-do-cartorio
```

## Preciso de uma chave minha?

| Opção | Quem controla | Custo por versão da chave |
| --- | --- | --- |
| **Padrão do Google** | O Google | Nada |
| **CMEK** em software | Você | US$ 0,06 por mês |
| **CMEK** em HSM, um cofre físico | Você | De US$ 1 a US$ 2,50 por mês |
| **EKM**, fora do Google | Você, em outro fornecedor | US$ 3 por mês |

> [!sim] O padrão basta para a maioria
>
> Vá para CMEK quando um contrato ou uma norma pedir, ou quando você precisar do poder de **desligar** o acesso a tudo de uma vez.

## Criar

```hcl chaves.tf
resource "google_kms_key_ring" "loja" {
  name     = "loja"
  location = "southamerica-east1" # a mesma região dos dados
}

resource "google_kms_crypto_key" "dados" {
  name            = "dados"
  key_ring        = google_kms_key_ring.loja.id
  purpose         = "ENCRYPT_DECRYPT"
  rotation_period = "7776000s" # 90 dias

  # 30 dias para se arrepender de uma destruição
  destroy_scheduled_duration = "2592000s"

  version_template {
    algorithm        = "GOOGLE_SYMMETRIC_ENCRYPTION"
    protection_level = "SOFTWARE"
  }

  lifecycle {
    prevent_destroy = true
  }
}

# quem cifra o bucket é o agente do Cloud Storage, e não você
data "google_storage_project_service_account" "gcs" {}

resource "google_kms_crypto_key_iam_member" "gcs" {
  crypto_key_id = google_kms_crypto_key.dados.id
  role          = "roles/cloudkms.cryptoKeyEncrypterDecrypter"
  member        = data.google_storage_project_service_account.gcs.member
}
```

> [!atencao] O chaveiro não se apaga
>
> Um *key ring* fica para sempre no projeto, com aquele nome. Não custa nada, mas escolha bem. Um `terraform destroy` só o esquece, e a criação seguinte reclama que já existe.

## Trocar a chave

A rotação cria uma **versão** nova. O que é gravado daí em diante usa a nova, e o que já existia continua lido com a antiga. Por isso, girar a chave **não** recifra o passado, e **não** se destrói a versão velha logo depois.

## Envelope: dados grandes

O KMS aceita até **64 KiB** por pedido. Para cifrar um arquivo de 2 GB, usa-se um envelope: uma chave descartável cifra o arquivo, e o KMS cifra **só a chave descartável**.

```ts envelope.ts
import { createCipheriv, randomBytes } from "node:crypto";
import { KeyManagementServiceClient } from "@google-cloud/kms";

const kms = new KeyManagementServiceClient();
const name = kms.cryptoKeyPath("loja-prod", "southamerica-east1", "loja", "dados");

export async function fechar(conteudo: Buffer) {
  const chaveDoArquivo = randomBytes(32);
  const iv = randomBytes(12);
  const cifra = createCipheriv("aes-256-gcm", chaveDoArquivo, iv);
  const corpo = Buffer.concat([cifra.update(conteudo), cifra.final()]);

  const [resposta] = await kms.encrypt({ name, plaintext: chaveDoArquivo });

  // guarde tudo junto: sem o KMS, nada disso abre
  return { corpo, iv, selo: cifra.getAuthTag(), chaveCifrada: resposta.ciphertext };
}
```

Os serviços do Google já fazem isso por dentro.

> [!nao] Destruir para economizar 6 centavos
>
> Uma versão antiga "sem uso" era a que abria os backups de 2024. Antes de destruir, **desative** por 90 dias. Se nada quebrar, então destrua.

> [!dominio]
>
> Quem administra a chave **não** deveria poder usá-la, e quem usa não deveria poder destruí-la. Ponha as chaves em um projeto separado, com outros donos: `roles/cloudkms.admin` para um grupo, `cryptoKeyEncrypterDecrypter` para as contas de serviço. O **Autokey** faz esse arranjo sozinho quando alguém cria um recurso.
