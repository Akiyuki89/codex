> [!definicao]
>
> Um **papel** é um pacote de permissões com nome. Existem três famílias: os **básicos**, enormes e antigos; os **predefinidos**, feitos sob medida para cada serviço; e os **personalizados**, que você monta.

> [!analogia] O molho de chaves
>
> O papel básico é o **molho com todas as chaves** do prédio: prático no primeiro dia e assustador no dia em que alguém o perde. O predefinido é a **chave do seu andar**. O personalizado é a **chave feita sob medida** no chaveiro.

```animacao
molho-de-chaves
```

## As três famílias

| Família | Exemplo | Quando usar |
| --- | --- | --- |
| **Básicos** | `roles/owner`, `roles/editor`, `roles/viewer` | Projeto de estudo |
| **Predefinidos** | `roles/run.developer`, `roles/cloudsql.client` | Quase sempre |
| **Personalizados** | `projects/loja-prod/roles/operadorDaLoja` | Quando o predefinido sobra ou falta |

## Como ler o nome

Uma **permissão** tem a forma `serviço.recurso.verbo`, como `storage.objects.get`. O papel agrupa várias. Os nomes seguem um costume:

| Sufixo | Costuma dar |
| --- | --- |
| `viewer` | Ver configuração, e às vezes os dados |
| `user`, `client`, `invoker` | **Usar** o serviço, sem mudar a configuração |
| `developer`, `editor` | Criar e alterar |
| `admin` | Tudo, inclusive dar permissão a outros |

```bash
# o que tem dentro deste papel?
gcloud iam roles describe roles/run.invoker

# quais papéis existem para Cloud Run?
gcloud iam roles list --filter="name:roles/run."
```

## Os papéis do dia a dia

| Para | Papel |
| --- | --- |
| Chamar um Cloud Run privado | `roles/run.invoker` |
| Conectar ao Cloud SQL | `roles/cloudsql.client` |
| Ler o valor de um segredo | `roles/secretmanager.secretAccessor` |
| Ler arquivos de um bucket | `roles/storage.objectViewer` |
| Publicar em um tópico | `roles/pubsub.publisher` |
| Consumir de uma assinatura | `roles/pubsub.subscriber` |
| Rodar consultas no BigQuery | `roles/bigquery.jobUser` **e** `roles/bigquery.dataViewer` |

A última linha confunde todo mundo: um papel deixa **ler a tabela**, e o outro deixa **gastar** processamento. Você precisa dos dois.

## Montar um papel

```hcl papel.tf
resource "google_project_iam_custom_role" "operador" {
  role_id     = "operadorDaLoja"
  title       = "Operador da Loja"
  description = "Ve servicos e reinicia VMs. Nao apaga nada."

  permissions = [
    "compute.instances.get",
    "compute.instances.list",
    "compute.instances.reset",
    "run.services.get",
    "run.services.list",
  ]
}
```

> [!nao] Personalizar tudo
>
> Quando um serviço ganha uma função nova, o Google atualiza os papéis predefinidos. Os seus, **não**. Cada papel personalizado é uma lista a mais para manter. Use em casos de verdade.

> [!atencao] Editor é maior do que parece
>
> Ele não consegue dar permissão a outros, mas cria VMs, altera código e apaga bancos. Alguns serviços ainda dão Editor à conta de serviço padrão. Bloqueie isso com a política `iam.automaticIamGrantsForDefaultServiceAccounts`, já ligada em organizações novas.

> [!sim] O caminho para o menor privilégio
>
> Comece com o predefinido mais estreito. Depois de 90 dias, veja as sugestões do **recomendador de IAM**: ele compara o que foi dado com o que foi usado e propõe um papel menor.
