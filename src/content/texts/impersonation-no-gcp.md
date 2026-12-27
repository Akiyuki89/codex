> [!definicao]
>
> **Impersonation** é quando uma identidade autenticada **assume por um tempo** a identidade de uma conta de serviço. Quem vem da AWS conhece a ideia como *AssumeRole*.

> [!analogia] O colete do supervisor
>
> O supervisor do turno veste um **colete** que abre o cofre. O colete fica na recepção: você assina o livro, usa por uma hora e devolve.
>
> A chave JSON é o oposto: é **dar uma cópia do cofre** para cada um levar para casa.

```animacao
colete-do-supervisor
```

## Chave ou impersonation

| | Chave JSON | Impersonation |
| --- | --- | --- |
| Validade | Até alguém apagar | Uma hora, por padrão |
| Se vazar | Acesso até ser descoberta | Token morto em minutos |
| Quem usou? | "A conta de serviço" | A **pessoa** e a conta |
| Tirar o acesso | Trocar a chave em todo lugar | Remover um papel |

## Liberar

```hcl impersonar.tf
resource "google_service_account" "deploy" {
  account_id   = "loja-deploy"
  display_name = "Publica a infraestrutura"
}

# o grupo pode vestir ESTE colete, e nenhum outro
resource "google_service_account_iam_member" "plataforma" {
  service_account_id = google_service_account.deploy.name
  role               = "roles/iam.serviceAccountTokenCreator"
  member             = "group:plataforma@loja.example"
}
```

## Usar

```bash
# um comando só
gcloud storage ls gs://loja-prod-notas \
  --impersonate-service-account=loja-deploy@loja-prod.iam.gserviceaccount.com

# um token para testar uma API com curl
gcloud auth print-access-token \
  --impersonate-service-account=loja-deploy@loja-prod.iam.gserviceaccount.com
```

No Terraform, o provider veste o colete sozinho:

```hcl provider.tf
provider "google" {
  project = "loja-prod"
  region  = "southamerica-east1"

  impersonate_service_account = "loja-deploy@loja-prod.iam.gserviceaccount.com"
}
```

Assim as pessoas têm pouca permissão no dia a dia, e só a conta `loja-deploy` pode mudar a infraestrutura.

> [!sim] Use para testar menor privilégio
>
> Criou uma conta nova e não sabe se os papéis bastam? Rode os comandos impersonando a conta. Descobre-se no terminal, e não em produção.

> [!nao] Dar Token Creator no projeto
>
> No projeto, o papel vale para **todas** as contas de serviço dele, inclusive a mais poderosa. Quem consegue vestir qualquer colete é administrador, só que sem aparecer na lista. Dê sempre **na conta**.

> [!dominio]
>
> Existem dois papéis parecidos. `serviceAccountUser` deixa **anexar** a conta a um recurso, como uma VM. `serviceAccountTokenCreator` deixa **pedir tokens** em nome dela. Os dois permitem subir de privilégio, porque quem cria uma VM com a conta também age como ela. Audite os dois juntos.
