> [!definicao]
>
> O **Secret Manager** guarda valores sensíveis, como senhas e chaves de API. Cada leitura passa pelo IAM e pode ficar registrada.

> [!analogia] O cofre do hotel
>
> A senha do cofre não fica no **bilhete da geladeira** (o código) nem no **quadro de avisos** (a variável de ambiente no repositório). Fica no cofre, cada hóspede abre só o **dele**, e a recepção sabe a que horas foi aberto.

```animacao
bilhete-na-geladeira
```

## Guardar

```hcl segredo.tf
resource "google_secret_manager_secret" "pagamentos" {
  secret_id = "pagamentos-api"

  replication {
    user_managed {
      replicas {
        location = "southamerica-east1" # o valor não sai do Brasil
      }
    }
  }

  # versão destruída espera uma semana antes de sumir de vez
  version_destroy_ttl = "604800s"
  deletion_protection = true
}

resource "google_secret_manager_secret_iam_member" "api_pagamentos" {
  secret_id = google_secret_manager_secret.pagamentos.id
  role      = "roles/secretmanager.secretAccessor"
  member    = google_service_account.api.member
}
```

O Terraform cria a **caixa**. O valor entra por fora, para não ficar gravado no *state*:

```bash
printf '%s' "$CHAVE" | gcloud secrets versions add pagamentos-api --data-file=-
```

> [!atencao] echo põe uma linha a mais
>
> `echo "senha"` grava a senha **com uma quebra de linha** no fim. O login falha, e os dois textos parecem iguais na tela. Use `printf '%s'`.

Se quiser mesmo passar pelo Terraform, use o campo `secret_data_wo`, que não é gravado no *state*.

## Usar

| Onde | Como |
| --- | --- |
| Cloud Run | Variável ou arquivo, direto na configuração |
| GKE | O complemento do Secret Manager monta como arquivo |
| Compute Engine e código | A biblioteca |

```ts segredo.ts
import { SecretManagerServiceClient } from "@google-cloud/secret-manager";

const cofre = new SecretManagerServiceClient();
let guardado: string | undefined;

export async function chaveDePagamento() {
  // uma leitura por processo: cada acesso é cobrado e conta na cota
  guardado ??= (
    await cofre.accessSecretVersion({
      name: "projects/loja-prod/secrets/pagamentos-api/versions/4",
    })
  )[0].payload?.data?.toString();

  if (!guardado) throw new Error("segredo vazio");
  return guardado;
}
```

> [!atencao] latest em produção
>
> Alguém grava uma versão errada, e **todas** as cópias que acordarem a partir dali quebram. Com o número fixo, trocar o segredo é uma publicação, que dá para testar e desfazer.

## Trocar sem derrubar

1. Crie a senha nova no sistema de destino, **sem apagar** a velha.
2. Grave como versão 5 e publique a aplicação apontando para ela.
3. Confira que ninguém mais lê a 4.
4. Desative a 4. Uma semana depois, apague a velha no destino.

O campo `rotation` do segredo manda um **aviso** no Pub/Sub na data marcada. Ele não troca nada: quem faz é uma função sua, que responde ao aviso.

> [!nao] Segredo que nem precisava existir
>
> Senha do Cloud SQL? Use o [login do IAM](/conceitos/conexoes-no-cloud-sql). Chave JSON de conta de serviço? Use a [federação](/conceitos/workload-identity-federation-no-gcp). Sobram no cofre só as chaves de terceiros.

> [!dominio]
>
> O registro de **quem leu** não vem ligado. Ative os registros de acesso a dados do Secret Manager nos [Audit Logs](/conceitos/cloud-audit-logs). No dia em que uma chave vazar, a primeira pergunta será "quem abriu e quando?", e sem isso não há resposta.
