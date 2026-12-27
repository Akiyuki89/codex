> [!definicao]
>
> O **IAM** (Identity and Access Management) responde a uma pergunta antes de cada ação: **quem** pode fazer **o quê**, em **qual recurso**?

> [!analogia] Crachá, cargo e porta
>
> O **principal** é a pessoa com o crachá. O **papel** é o cargo: "estoquista" abre o depósito, "caixa" abre o caixa. O **recurso** é a porta.
>
> Você não negocia porta por porta. Diz "Ana é estoquista do depósito 3", e o resto vem junto.

```animacao
cracha-cargo-porta
```

## As três peças

| Peça | O que é | Exemplo |
| --- | --- | --- |
| **Principal** | Quem pede | `user:ana@loja.example` |
| **Papel** (role) | Pacote de permissões | `roles/storage.objectViewer` |
| **Recurso** | Onde vale | O bucket `loja-prod-notas` |

A ligação entre principal e papel se chama **binding**. O conjunto de bindings de um recurso é a **allow policy** dele.

## Quem pode ser um principal

| Tipo | Como se escreve | Uso |
| --- | --- | --- |
| Pessoa | `user:ana@loja.example` | Evite em produção: prefira grupo |
| **Grupo** | `group:devs@loja.example` | O jeito certo para gente |
| **Conta de serviço** | `serviceAccount:loja-api@loja-prod.iam.gserviceaccount.com` | Programas |
| Identidade federada | `principal://…` ou `principalSet://…` | GitHub, outra nuvem |
| Qualquer conta Google | `allAuthenticatedUsers` | Quase nunca |
| O mundo | `allUsers` | Só para o que é público de propósito |

> [!atencao] allAuthenticatedUsers não é "o pessoal da empresa"
>
> É **qualquer pessoa do planeta** com uma conta Google. Trate como público.

## Como o Google decide

**A cada chamada**

```fluxo
Existe uma regra que nega? Acabou, está negado
Há um limite que exclui este recurso? Negado
Algum papel, aqui ou acima, dá a permissão? Permitido
Nada encontrado? Negado
```

Sem permissão explícita, a resposta é **não**. E a permissão pode estar em qualquer nível acima: no projeto, na pasta ou na organização.

## Conceder

```bash
gcloud projects add-iam-policy-binding loja-prod \
  --member="group:devs@loja.example" \
  --role="roles/run.viewer" \
  --condition=None
```

```hcl iam.tf
# no projeto inteiro: leitura do Cloud Run para o time
resource "google_project_iam_member" "devs" {
  project = "loja-prod"
  role    = "roles/run.viewer"
  member  = "group:devs@loja.example"
}

# em um bucket só: a API lê as notas e mais nada
resource "google_storage_bucket_iam_member" "api_notas" {
  bucket = google_storage_bucket.notas.name
  role   = "roles/storage.objectViewer"
  member = google_service_account.api.member
}
```

## Os três recursos do Terraform

Esta tabela evita um desastre clássico:

| Recurso termina em | O que faz | Risco |
| --- | --- | --- |
| `_iam_member` | **Acrescenta** um principal a um papel | Baixo |
| `_iam_binding` | Manda na lista **inteira** daquele papel | Remove quem não está no código |
| `_iam_policy` | Manda em **tudo** do recurso | Pode remover até você e os agentes do Google |

> [!sim] Comece sempre com member
>
> Os outros dois servem para quem quer que o código seja a única verdade, e já sabe quem mais tem acesso ali.

> [!dominio]
>
> Mudança de IAM não vale no mesmo instante. Costuma levar uns dois minutos e pode passar de sete. Se um teste falha logo depois do `apply`, espere antes de dar um papel maior. É assim que nascem os "Editor" esquecidos.

> [!nao] Dar o papel no projeto porque é mais fácil
>
> "Ler arquivos" no projeto vale para **todos** os buckets, os de hoje e os do ano que vem. No bucket, vale só para ele.
