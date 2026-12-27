> [!definicao]
>
> Uma **conta de serviço** é a identidade usada por um **programa**, e não por uma pessoa. Ela tem um e-mail, recebe papéis como qualquer um e não tem senha.

> [!analogia] O crachá do robô
>
> A loja tem um robô que repõe as prateleiras. Ele não usa o crachá da Ana: tem o **dele**, que abre só o depósito. Se o robô enlouquecer, você cancela **um** crachá, e a Ana continua trabalhando.

```animacao
cracha-do-robo
```

## Duas naturezas ao mesmo tempo

É a parte que confunde. Uma conta de serviço é:

| Como | Quer dizer | Papel envolvido |
| --- | --- | --- |
| **Principal** | Ela **recebe** permissões: a API lê o bucket | `roles/storage.objectViewer` dado **a ela** |
| **Recurso** | Outros têm permissão **sobre ela**: Ana pode usá-la | `roles/iam.serviceAccountUser` dado **nela** |

Por isso, publicar um serviço com uma conta anexada exige permissão nos dois: no serviço e na conta.

## Criar, dar acesso e anexar

```hcl conta.tf
resource "google_service_account" "api" {
  account_id   = "loja-api"
  display_name = "API da Loja"
}

# só o que ela precisa: ler um segredo específico
resource "google_secret_manager_secret_iam_member" "api_banco" {
  secret_id = google_secret_manager_secret.banco.id
  role      = "roles/secretmanager.secretAccessor"
  member    = google_service_account.api.member
}

resource "google_cloud_run_v2_service" "api" {
  name     = "loja-api"
  location = "southamerica-east1"

  template {
    service_account = google_service_account.api.email

    containers {
      image = "southamerica-east1-docker.pkg.dev/loja-prod/apps/api:1.4.0"
    }
  }
}
```

Dentro do contêiner, o código não faz nada de especial. A biblioteca pede uma credencial ao **servidor de metadados**, recebe um token que vale cerca de uma hora e renova sozinha. É a [ADC](/conceitos/application-default-credentials) em ação.

## Três contas que você vai ver

| Tipo | Exemplo | Quem criou |
| --- | --- | --- |
| **Sua** | `loja-api@loja-prod.iam.gserviceaccount.com` | Você |
| **Padrão** | `482910337562-compute@developer.gserviceaccount.com` | O Google, ao ligar a API |
| **Agente de serviço** | `service-482910337562@…gserviceaccount.com` | O Google, para o serviço agir por você |

> [!atencao] Não apague os agentes de serviço
>
> Eles parecem lixo na tela de IAM, mas é com eles que o Pub/Sub, o GKE ou o Cloud Run fazem o próprio trabalho. Remover o papel de um deles quebra o serviço de um jeito difícil de entender.

> [!nao] Rodar tudo com a conta padrão
>
> Quando você não escolhe a conta, VMs e Cloud Run usam a padrão do Compute Engine. Todas as aplicações dividem o mesmo crachá, que em projetos antigos ainda tem o papel **Editor**.

## E a chave JSON?

Dá para baixar uma chave da conta. Ela é um arquivo que **não expira**, funciona de qualquer lugar do mundo e não avisa quando é copiada. Por isso organizações novas já nascem com a criação bloqueada.

```ramos
De onde o programa roda?
Dentro do Google Cloud -> Conta anexada ao recurso
No GKE -> Workload Identity Federation for GKE
No GitHub, no GitLab, na AWS ou no Azure -> Workload Identity Federation
No computador de um desenvolvedor -> Login local da ADC
Em um sistema antigo que só aceita arquivo -> Chave, com dono, prazo e troca
```

> [!dominio]
>
> Contas paradas viram porta dos fundos. O recomendador lista as que ninguém usou nos últimos 90 dias. **Desative** antes de apagar: se algo quebrar, você religa em um segundo. Apagada, ela pode ser recuperada por 30 dias, e recriar com o mesmo nome **não** devolve as permissões antigas, porque o identificador interno é outro.
